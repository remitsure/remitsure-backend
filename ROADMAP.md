# Roadmap

Where the RemitSure backend is heading. Items link to open issues where one exists. GitHub is the source of truth for status: see [open issues](https://github.com/remitsure/remitsure-backend/issues).

## Now: a reliable indexer

- Page with the RPC cursor so no event is skipped inside a ledger ([#1](https://github.com/remitsure/remitsure-backend/issues/1))
- Indexer lag and staleness in `/health/ready` ([#2](https://github.com/remitsure/remitsure-backend/issues/2)) and Prometheus metrics ([#11](https://github.com/remitsure/remitsure-backend/issues/11))
- Tests for `applyEvent` and the indexer tick ([#14](https://github.com/remitsure/remitsure-backend/issues/14), [#15](https://github.com/remitsure/remitsure-backend/issues/15))
- 64 bit remittance ids ([#19](https://github.com/remitsure/remitsure-backend/issues/19))
- A reindex script for recovery ([#10](https://github.com/remitsure/remitsure-backend/issues/10))

## Next: a better API for senders and payees

- Expired remittances and an `EXPIRED` filter ([#3](https://github.com/remitsure/remitsure-backend/issues/3)), totals for pagination ([#4](https://github.com/remitsure/remitsure-backend/issues/4))
- A full event timeline on every receipt ([#5](https://github.com/remitsure/remitsure-backend/issues/5))
- Volume totals per token ([#6](https://github.com/remitsure/remitsure-backend/issues/6)) and short caching of stats ([#17](https://github.com/remitsure/remitsure-backend/issues/17))
- CSV export for accounting ([#9](https://github.com/remitsure/remitsure-backend/issues/9)) and OpenAPI docs ([#8](https://github.com/remitsure/remitsure-backend/issues/8))

## Later: payees in the loop

- Notify payees when money arrives, so payments do not expire unclaimed ([#7](https://github.com/remitsure/remitsure-backend/issues/7))
- Payee search by address ([#16](https://github.com/remitsure/remitsure-backend/issues/16))
- Anchor (SEP-24) status for payees cashing out to local currency
- Index several contracts and networks from one deployment

## Before mainnet

- Load test of the indexer against a high event volume
- Backup and restore drill for the database
- Paid database plan or a host without compute limits

## How to influence this

Open an issue describing the problem you want solved, or comment on an existing one. See [CONTRIBUTING.md](CONTRIBUTING.md).
