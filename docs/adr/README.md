# Architecture decision records

Short notes on decisions that shape the backend, why we made them, and what they cost. Each record is numbered and never rewritten. If a decision changes, add a new record that supersedes the old one.

| #                                             | Decision                                           | Status   |
| --------------------------------------------- | -------------------------------------------------- | -------- |
| [0001](0001-chain-is-the-source-of-truth.md)  | The chain is the source of truth                   | Accepted |
| [0002](0002-poll-rpc-for-events.md)           | Poll Soroban RPC for events inside the API process | Accepted |
| [0003](0003-amounts-are-decimal-strings.md)   | Amounts are decimal strings                        | Accepted |
| [0004](0004-let-serverless-postgres-sleep.md) | Let serverless Postgres sleep                      | Accepted |
