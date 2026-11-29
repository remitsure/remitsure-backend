<p align="center"><img src="docs/logo.svg" width="96" alt="RemitSure logo"></p>

# remitsure-backend

API, payee directory and Soroban event indexer for **RemitSure**: send money home for a purpose, and be sure it is used for it.

The contract holds the money and enforces the rules. This service watches the contract's events and keeps a queryable copy in Postgres, so the web app can search payees, show a sender everything they have sent, show a school everything waiting to be claimed, and serve a public receipt for every payment.

## Repos

| Repo                                                                    | What it is                                        |
| ----------------------------------------------------------------------- | ------------------------------------------------- |
| [remitsure-contracts](https://github.com/remitsure/remitsure-contracts) | Soroban contract that locks, releases and refunds |
| **remitsure-backend** (this repo)                                       | API, event indexer, payee directory               |
| [remitsure-frontend](https://github.com/remitsure/remitsure-frontend)   | Next.js app with Stellar wallet                   |

## Stack

Fastify 5, Prisma 6 on Postgres, Zod, Pino, `@stellar/stellar-sdk`, Vitest.

## Quick start

```bash
cp .env.example .env     # set DATABASE_URL and REMITSURE_CONTRACT_ID
npm install
npm run db:migrate
npm run dev              # http://localhost:4000/health
```

| Command              | What it does                              |
| -------------------- | ----------------------------------------- |
| `npm run dev`        | API with reload (indexer runs in process) |
| `npm run indexer`    | Indexer on its own                        |
| `npm test`           | Unit tests                                |
| `npm run check`      | Typecheck, lint, format check, tests      |
| `npm run db:migrate` | Create and apply a migration              |

## Environment variables

All variables are parsed and validated by `src/config.ts`. `.env.example` lists them with example values.

| Variable                | Default                               | Required | What it does                                 |
| ----------------------- | ------------------------------------- | -------- | -------------------------------------------- |
| `PORT`                  | `4000`                                | No       | Port the API listens on                      |
| `HOST`                  | `0.0.0.0`                             | No       | Interface the API binds to                   |
| `LOG_LEVEL`             | `info`                                | No       | Pino log level: `fatal` to `trace`           |
| `CORS_ORIGINS`          | `http://localhost:3000`               | No       | Comma-separated allowed frontend origins     |
| `DATABASE_URL`          | none                                  | Yes      | Postgres connection string                   |
| `STELLAR_NETWORK`       | `testnet`                             | No       | `testnet` or `mainnet`                       |
| `SOROBAN_RPC_URL`       | `https://soroban-testnet.stellar.org` | No       | Soroban RPC endpoint                         |
| `REMITSURE_CONTRACT_ID` | none                                  | No       | Soroban contract ID (starts with `C`)        |
| `INDEXER_ENABLED`       | `true`                                | No       | Run the event indexer inside the API process |
| `INDEXER_POLL_MS`       | `5000`                                | No       | Indexer poll interval in ms (minimum `1000`) |
| `INDEXER_START_LEDGER`  | none                                  | No       | Ledger to start from; empty = latest ledger  |

## Docs

| Doc                               | What it covers                                          |
| --------------------------------- | ------------------------------------------------------- |
| [API reference](docs/API.md)      | Every endpoint, query parameter and response            |
| [Indexer](docs/INDEXER.md)        | How contract events reach Postgres, cursor and recovery |
| [Database schema](docs/SCHEMA.md) | Tables, columns and why they look the way they do       |
| [Deployment](docs/DEPLOYMENT.md)  | Render, Neon, environment and keeping the service awake |
| [Runbook](docs/RUNBOOK.md)        | What to do when the live service misbehaves             |
| [Decisions](docs/adr/README.md)   | Architecture decision records                           |
| [Roadmap](ROADMAP.md)             | What comes next                                         |

## Deploying

`render.yaml` sets up the API on Render. The database is a free Postgres on Neon, because Render's free Postgres is suspended after 30 days. Set `DATABASE_URL` (the Neon connection string), `REMITSURE_CONTRACT_ID`, `INDEXER_START_LEDGER` and `CORS_ORIGINS` in the dashboard. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the full steps.

## License

MIT
