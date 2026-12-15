import assert from "node:assert/strict";
import test from "node:test";

import { resolveAccountIdentities } from "./transactions-identity.ts";

const details = (hash: string, currency = "EUR") => ({
  raw: { identification_hash: hash, currency, cash_account_type: "CACC" },
});

test("each account says why its ref will or won't survive a reconnect", () => {
  const resolved = resolveAccountIdentities("Revolut", "IE", [
    details("main"),
    "unavailable",
    { raw: { currency: "not-a-currency" } },
    { raw: { currency: "EUR" } },
    details("shared"),
    details("shared"),
    details("shared", "GBP"),
  ]);
  assert.deepEqual(
    resolved.map((account) => account.refStability),
    [
      "stable",
      "details_unavailable",
      "details_invalid",
      "no_identification_hash",
      "duplicate_identity",
      "duplicate_identity",
      "stable",
    ],
  );
  assert.ok(resolved[0].stableIdentity);
  assert.ok(resolved[6].stableIdentity);
  for (const account of resolved.slice(1, 6))
    assert.equal(account.stableIdentity, undefined);
  assert.equal(resolved[4].details?.currency, "EUR");
});

test("the same bank details give the same identity in a new session", () => {
  const [first] = resolveAccountIdentities("Revolut", "IE", [details("main")]);
  const [second] = resolveAccountIdentities("Revolut", "IE", [details("main")]);
  assert.equal(first.stableIdentity, second.stableIdentity);
});
