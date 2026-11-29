# 0002: Poll Soroban RPC for events inside the API process

Status: Accepted

## Context

Contract events have to reach Postgres. Options were a separate worker service, a third party indexing service, or polling `getEvents` from the API process.

## Decision

Poll Soroban RPC `getEvents` every `INDEXER_POLL_MS` (5 seconds by default) from inside the API process, filtered to the RemitSure contract. Each event is applied and the cursor saved in one database transaction. `INDEXER_ENABLED=false` turns it off for API only instances.

## Consequences

- One free web service runs everything, which keeps hosting at zero cost for testnet.
- Applying an event and saving the cursor together means a crash never loses or double applies an event.
- RPC keeps only about 7 days of events. If the service is down longer, the gap must be backfilled from an archive. The indexer detects this, skips ahead and logs the skipped range rather than stopping.
- Running several API instances would run several indexers. That is safe because every write is idempotent, but wasteful. A separate worker is the path when we scale.
