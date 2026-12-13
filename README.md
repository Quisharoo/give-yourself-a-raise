# give yourself a raise

Explore spending and recurring charges in a private web app or ChatGPT, with read-only bank access through Enable Banking.

The goal is not a budget. It is to find the few discretionary categories that could free up about 10% of monthly spending power.

## use

It is a Next.js app for one owner. You need Node 22, a Neon Postgres database, an Enable Banking application, a Clerk application for the website and an Auth0 API for ChatGPT.

```sh
npm install
npm run dev                              # local development
npm run build && npm run start -- --port 3001
```

Put settings in `.env.local`. Never commit `.env*` files, private keys or local certs.

- `APP_BASE_URL`: the deployed HTTPS origin, used for the Enable Banking callback.
- `ENABLE_BANKING_APPLICATION_ID` and `ENABLE_BANKING_PRIVATE_KEY_PEM` (or `ENABLE_BANKING_PRIVATE_KEY_PATH`, a path to the key file).
- `DATABASE_URL`: the Neon pooled connection string.
- `BANK_CONNECTION_ENCRYPTION_KEY`: 32 random bytes, base64 (`openssl rand -base64 32`).
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` for website sign-in.
- `PRIVATE_PLUGIN_SUBJECT`: the Clerk user ID that owns the bank connection.
- `AUTH0_ISSUER_BASE_URL`, `AUTH0_AUDIENCE` and `AUTH0_OWNER_SUBJECT` (the owner's Auth0 user ID, not the Clerk ID) for MCP OAuth.

Without both Clerk keys, the website falls back to a password gate: set `APP_LOGIN_PASSWORD`, `APP_LOGIN_SECRET` (`openssl rand -hex 32`) and `PRIVATE_PLUGIN_SUBJECT`. Its tokens are bound to the owner and expire after twelve hours. A partial Clerk setup, or a missing owner subject, denies access.

Then sign in, connect your bank once and open the brief at `/`.

### chatgpt

ChatGPT is the MCP client; this service never calls the OpenAI API. The full setup and verification checklist is in [docs/chatgpt-app.md](docs/chatgpt-app.md). In short:

1. Deploy, and register `/api/enable-banking/callback` with Enable Banking.
2. Configure Auth0 with dynamic client registration, the `read:bank_data` scope and, separately, `write:classifications`.
3. In ChatGPT developer mode, add the private app at `https://<your-host>/mcp`. The owner's deployment is `https://give-yourself-a-raise.vercel.app/mcp`.

The MCP exposes read tools (`get_connection_status`, `get_account_summary`, `summarize_spending`, `find_transactions`, `get_transaction_totals`, `compare_spending_periods`, `get_recurring_transactions`, `list_classification_rules`) and three label writes (`upsert_classification_rule`, `delete_classification_rule`, `set_transaction_override`) that need both scopes. Nothing can move money. Results never include IBANs, provider account IDs, session IDs or raw provider payloads. Arguments, totals and paging are specified in [docs/mcp-financial-contract.md](docs/mcp-financial-contract.md).

### hosting

The app deploys to Vercel Hobby. [render.yaml](render.yaml) is a Render Blueprint for the free web-service plan. Keep production database, banking and encryption credentials out of preview deployments. Local bank-payload capture (`ENABLE_BANKING_CAPTURE_LOCAL=1`) is ignored in production and on Vercel.

### routes

- `/`: landing, loading and live brief.
- `/api/enable-banking/connect` and `/callback`: bank consent; the callback stores the encrypted connection under the owner.
- `/api/enable-banking/disconnect`: same-origin POST that revokes the connection.
- `/api/enable-banking/session` and `/analysis`: raw linked-account JSON and the analysis payload.
- `/mcp` and `/.well-known/oauth-protected-resource`: the authenticated MCP endpoint and its OAuth discovery.
- `/privacy` and `/terms`: public policies. Their text lives once in [src/lib/legal/documents.ts](src/lib/legal/documents.ts); `npm run legal:site` regenerates the GitHub Pages copies in `site/`, and `npm test` fails if they drift.

## how it works

Bank data is fetched on demand and never stored. The database holds only the encrypted Enable Banking session ID, fetch metadata, classification rules and one-off labels. Account and transaction references and paging cursors are HMAC-signed and bound to the user, so no transaction snapshot or cursor table is needed. Each read reports what was actually fetched and when; a failed fetch never becomes an empty history.

Classification is deterministic and conservative. Rules own high-confidence merchants, ambiguous families such as Apple and Amazon stay broad, and uncertain spend is shown apart. Outflows split into behavioural spend (the cut candidates), fixed costs (context, not cuts) and wealth flow (savings, transfers, FX). The web brief and every MCP read use the same rules from [src/lib/analysis](src/lib/analysis), with owner rules and overrides loaded as one snapshot per read.

Two identities guard access. The website owner is a Clerk user; MCP callers present an Auth0 token whose subject must match `AUTH0_OWNER_SUBJECT` before it is mapped to the Clerk-owned connection.

## develop

```sh
npm test && npm run typecheck && npm run lint
```

The tests use synthetic data and signed JWTs against a local JWKS server; they need no credentials. `npm run smoke:mcp` runs the real MCP SDK against synthetic bank data. `npm run verify:storage` runs the application SQL against a throwaway local PostgreSQL (needs `initdb`, `pg_ctl` and `psql` on PATH).

## license

MIT, see [LICENSE](LICENSE).
