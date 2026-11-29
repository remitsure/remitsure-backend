# Runbook

What to check and do when the live backend misbehaves. Each entry is something that has actually happened or is likely to, with the fix.

Live service: `https://remitsure-backend.onrender.com`. Database: Postgres on Neon. Host: Render free web service, kept awake by an uptime ping to `/health` every 10 minutes.

## First checks

```bash
curl -s https://remitsure-backend.onrender.com/health         # is the process up, which version
curl -s https://remitsure-backend.onrender.com/health/ready   # database and indexer
```

| `/health/ready` says                           | Go to                                           |
| ---------------------------------------------- | ----------------------------------------------- |
| `"db": false`, status 503                      | [Database unreachable](#database-unreachable)   |
| `"lastLedger": null` for more than a minute    | [Indexer not advancing](#indexer-not-advancing) |
| `lastLedger` far behind the network            | [Indexer not advancing](#indexer-not-advancing) |
| Request hangs for 30 to 60 seconds, then works | [Cold start](#cold-start)                       |

The latest network ledger: `curl -s -X POST https://soroban-testnet.stellar.org -H 'content-type: application/json' -d '{"jsonrpc":"2.0","id":1,"method":"getLatestLedger"}'`

## Database unreachable

Symptoms: `/health/ready` returns `"db": false`, list endpoints return `500 internal_error`. `/health` still answers, because the start script starts the API even when migrations cannot reach the database. The indexer keeps retrying, waiting longer after each failure up to a minute, and logs `indexer recovered` once the database is back.

1. Render dashboard, `remitsure-backend`, Logs. Look for `database unreachable, starting without applying migrations`, `P1001` or `Can't reach database server`.
2. Render, Environment: `DATABASE_URL` must point at Neon (`neon.tech`), not at a Render database.
3. Neon dashboard: check the project is active. On the free plan the monthly compute allowance can run out, and Neon then refuses connections until it resets. The indexer only writes its quiet cursor about once an hour so the database can sleep. If usage is still high, look for something polling the database (an uptime check on `/health/ready` instead of `/health`, for example).
4. Once the database is back, nothing else is needed: the indexer resumes from its saved cursor. Migrations apply on the next deploy or restart (Render, Manual Deploy, Restart service).

## Indexer not advancing

1. Logs: look for `indexer tick failed`. The `err` field says why.
2. `startLedger must be within the ledger range`: the cursor is older than RPC retention (about 7 days). The indexer skips ahead on its own and logs `indexer cursor is older than RPC retention` with the skipped range. Events in that range were not indexed. Recover them from an archive source or by replaying from the contract if needed.
3. RPC errors or timeouts: check https://status.stellar.org. The indexer retries on the next poll.
4. `REMITSURE_CONTRACT_ID is empty`: the indexer never started. Set the variable and redeploy.

## Cold start

Render's free plan stops the service after 15 minutes without traffic, and the first request then takes up to a minute. The uptime ping keeps it awake. If cold starts come back, check the ping is still running and hitting `/health`. The frontend retries API calls for about 30 seconds while the backend wakes up.

## Wrong data after a contract redeploy

1. Set `REMITSURE_CONTRACT_ID` to the new contract and `INDEXER_START_LEDGER` to its deploy ledger.
2. The cursor is stored per contract id, so the new contract starts fresh while old rows stay. A reindex script is planned in [#10](https://github.com/remitsure/remitsure-backend/issues/10).

## Rotating the database password

1. Neon: reset the role password and copy the new connection string.
2. Render: update `DATABASE_URL` and save. Render redeploys.
3. Check `/health/ready`.

Never paste the connection string into issues, chats or logs. The backend never logs it.
