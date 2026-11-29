# Changelog

All notable changes to this repo are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- `/health` reports the deployed version, and the service logs a one line summary of its configuration at start.
- Runbook, deployment guide, database schema reference, architecture decision records and a roadmap.
- Environment variable table in the README (thanks @sanketpatel32, #21).
- Dependabot for npm, GitHub Actions and Docker.
- PR safety check, CODEOWNERS and a security checklist in the pull request template.

### Fixed

- The indexer recovers on its own when its cursor is older than RPC retention, instead of failing on every poll.
- The quiet cursor is saved, so restarts do not rescan days of empty ledgers, and it is saved hourly so serverless Postgres can sleep.
- Repo links in the README now point to GitHub.
- The API starts even when the database is unreachable, so `/health` answers and `/health/ready` reports the outage, instead of the service restarting in a loop. Other migration errors still stop the start.
- The indexer waits longer after each failed poll, up to a minute, so an outage does not log an error every few seconds.

### Security

- Updated `zod` to 4.6.7, which fixes a memory exhaustion advisory (GHSA-mrhx-c7xc-m3w5) in request validation. Two remaining advisories are inside the Prisma CLI config loader, which only runs `migrate deploy` at start and never sees user input. They need the Prisma 7 upgrade.

### Changed

- The database moved from Render Postgres to Neon. `render.yaml` no longer creates a database.

## [0.1.0]

### Added

- Fastify API: payees, remittances, public receipts and stats.
- Soroban event indexer that writes to Postgres with a saved cursor.
- Prisma schema and migrations, CI with a migrations check, Render blueprint and Dockerfile.
