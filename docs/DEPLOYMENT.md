# Deployment

The live backend runs on Render with Postgres on Neon. Both have free plans that are enough for testnet.

## Database (Neon)

1. Create a Neon project in the region closest to your Render service (US West for Oregon).
2. Copy the connection string with connection pooling off. It ends with `?sslmode=require`.
3. Keep the compute size at the smallest setting with scale to zero on. The indexer is written to let the database sleep.

Render's free Postgres is suspended after 30 days, which is why the database lives on Neon.

## Service (Render)

`render.yaml` is a Render Blueprint for the web service. Create a Blueprint from this repo, then set these in the dashboard (they are `sync: false`, so they never live in git):

| Variable                | Value                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------- |
| `DATABASE_URL`          | The Neon connection string                                                                  |
| `REMITSURE_CONTRACT_ID` | The deployed contract id                                                                    |
| `INDEXER_START_LEDGER`  | The contract's deploy ledger, so the indexer backfills                                      |
| `CORS_ORIGINS`          | The frontend URL, for example `https://remitsure-frontend.vercel.app,http://localhost:3000` |

Every start runs `scripts/start.sh`, which applies migrations with `npx prisma migrate deploy` and then starts the server. If the database cannot be reached, it starts anyway so `/health` answers and `/health/ready` reports `"db": false`. Any other migration error stops the start.

If the service was created by hand instead of from the Blueprint, set the start command in the dashboard to `sh scripts/start.sh`.

The full list of variables is in the [README](../README.md#environment-variables).

## Keep it awake

Render's free plan sleeps after 15 minutes without traffic. Add an uptime ping (cron-job.org works) for `GET /health` every 10 minutes. Use `/health`, not `/health/ready`: liveness never touches the database, so the ping does not use database compute.

## Check a deploy

```bash
curl -s https://remitsure-backend.onrender.com/health        # version of the running build
curl -s https://remitsure-backend.onrender.com/health/ready  # database and indexer
```

The first log line after start, `remitsure-backend started`, shows the network, contract id, start ledger and CORS origins the deploy is using.

## Docker

The `Dockerfile` builds a production image (Node 22) for any other host. Pass the same environment variables.

For what to do when something breaks, see the [runbook](RUNBOOK.md).
