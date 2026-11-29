# 0004: Let serverless Postgres sleep

Status: Accepted

## Context

The database runs on Neon's free plan, which bills compute only while the database is awake and suspends it after 5 idle minutes. The indexer polls every 5 seconds. In November 2026 the indexer saved its cursor about every 5 minutes during quiet periods, which kept the database awake around the clock. It used the whole monthly allowance, and the live API lost its database until the allowance reset.

## Decision

- Polls that find no events never touch the database.
- The quiet cursor is saved about every 720 ledgers, roughly once an hour.
- Uptime pings use `/health`, which never touches the database.

## Consequences

- The database sleeps most of the day and compute use stays well inside the free plan.
- After a restart the indexer may rescan up to an hour of ledgers. Every write is idempotent (an upsert or a status update), so this is safe and cheap.
- Any new feature that reads or writes the database on a timer must respect this. Review it against this record.
