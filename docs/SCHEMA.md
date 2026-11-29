# Database schema

Postgres, managed by Prisma. The source of truth is [`prisma/schema.prisma`](../prisma/schema.prisma), and migrations live in [`prisma/migrations`](../prisma/migrations). Everything in the database is rebuilt from contract events, so it is a read optimised copy of the chain, not a source of truth.

## `Payee`

One row per registered payee, from `payee_registered` and `payee_verified`.

| Column         | Type              | Notes                                                |
| -------------- | ----------------- | ---------------------------------------------------- |
| `address`      | text, primary key | The payee's Stellar address                          |
| `name`         | text              | Display name                                         |
| `category`     | enum              | `SCHOOL`, `LANDLORD`, `HOSPITAL`, `UTILITY`, `OTHER` |
| `verified`     | boolean           | Admin badge                                          |
| `registeredAt` | timestamp         | Ledger close time of the registration                |
| `updatedAt`    | timestamp         | Set by Prisma                                        |

Indexes: `category`, `verified`.

## `Remittance`

One row per remittance, created by `remittance_sent` and updated by `remittance_claimed`, `remittance_rejected` and `remittance_refunded`.

| Column      | Type                 | Notes                                                                                                          |
| ----------- | -------------------- | -------------------------------------------------------------------------------------------------------------- |
| `id`        | integer, primary key | Same id as on chain. 64 bit ids are tracked in [#19](https://github.com/remitsure/remitsure-backend/issues/19) |
| `sender`    | text                 | Sender address                                                                                                 |
| `payee`     | text                 | Payee address. Plain column, not a foreign key, see below                                                      |
| `token`     | text                 | Token contract id                                                                                              |
| `amount`    | text                 | Smallest unit as a decimal string, see below                                                                   |
| `reference` | text                 | What the money is for                                                                                          |
| `expiresAt` | timestamp            | Claim deadline                                                                                                 |
| `status`    | enum                 | `PENDING`, `CLAIMED`, `REJECTED`, `REFUNDED`                                                                   |
| `sentAt`    | timestamp            | Ledger close time of `send`                                                                                    |
| `sentTx`    | text                 | Transaction hash of `send`                                                                                     |
| `settledAt` | timestamp, null      | Ledger close time of the final action                                                                          |
| `settledTx` | text, null           | Transaction hash of the final action                                                                           |
| `updatedAt` | timestamp            | Set by Prisma                                                                                                  |

Indexes: `sender`, `payee`, `status`.

## `IndexerCursor`

One row per contract id, so the indexer resumes where it stopped.

| Column       | Type              | Notes                       |
| ------------ | ----------------- | --------------------------- |
| `contractId` | text, primary key | The contract being indexed  |
| `lastLedger` | integer           | Last ledger fully processed |
| `updatedAt`  | timestamp         | Set by Prisma               |

## Design notes

- **Amounts are strings.** On chain amounts are `i128`, which does not fit in a Postgres `bigint` or a JavaScript number. They are stored and returned as decimal strings. See [ADR 0003](adr/0003-amounts-are-decimal-strings.md).
- **No foreign key from `Remittance.payee` to `Payee`.** Events can arrive for a payee the indexer has not stored yet (for example after starting from a later ledger). A foreign key would make those inserts fail.
- **Expiry is not a status.** A pending remittance past `expiresAt` is still `PENDING`, as on chain. Clients compare the deadline. An `expired` flag is planned in [#3](https://github.com/remitsure/remitsure-backend/issues/3).

## Changing the schema

```bash
npm run db:migrate -- --name describe_the_change
```

Commit the schema and the new migration together. CI applies all migrations to a fresh Postgres and fails if the schema and migrations disagree.
