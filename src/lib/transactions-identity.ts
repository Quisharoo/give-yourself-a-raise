import {
  enableBankingAccountDetailsSchema,
  type AccountRefStability,
  type EnableBankingAccountDetails,
} from "./enable-banking/types";
import { createHmac } from "node:crypto";

export interface TransactionIdentity {
  ref: string | null;
  supported: boolean;
  reason: string | null;
  evidence: string | null;
}

export function stableRef(
  subject: string,
  kind: "acc" | "txn",
  identity: string,
) {
  const encoded = process.env.BANK_CONNECTION_ENCRYPTION_KEY?.trim();
  if (!encoded || Buffer.from(encoded, "base64").length !== 32)
    throw new Error(
      "A valid bank encryption key is required for stable classification references.",
    );
  return `${kind}_${createHmac("sha256", Buffer.from(encoded, "base64"))
    .update(JSON.stringify(["classification-v1", subject, kind, identity]))
    .digest("base64url")}`;
}

export interface ResolvedAccountIdentity {
  details?: EnableBankingAccountDetails;
  stableIdentity?: string;
  refStability: AccountRefStability;
}

/** The account-details response, or "unavailable" when the request failed. */
export type AccountDetailsResult = { raw: unknown } | "unavailable";

/**
 * The one owner of account identity: decides, for every account in a session,
 * which identity its ref is built from and why.
 */
export function resolveAccountIdentities(
  provider: string,
  country: string,
  results: AccountDetailsResult[],
): ResolvedAccountIdentity[] {
  const resolved = results.map((result): ResolvedAccountIdentity => {
    if (result === "unavailable") return { refStability: "details_unavailable" };
    const parsed = enableBankingAccountDetailsSchema.safeParse(result.raw);
    if (!parsed.success) return { refStability: "details_invalid" };
    const details = parsed.data;
    if (!details.identification_hash)
      return { details, refStability: "no_identification_hash" };
    return {
      details,
      refStability: "stable",
      stableIdentity: JSON.stringify([
        provider,
        country,
        details.identification_hash,
        details.currency ?? null,
        details.cash_account_type ?? null,
      ]),
    };
  });
  const counts = new Map<string, number>();
  for (const { stableIdentity } of resolved)
    if (stableIdentity)
      counts.set(stableIdentity, (counts.get(stableIdentity) ?? 0) + 1);
  return resolved.map((account) =>
    account.stableIdentity && counts.get(account.stableIdentity) !== 1
      ? { details: account.details, refStability: "duplicate_identity" }
      : account,
  );
}
