# 0003: Amounts are decimal strings

Status: Accepted

## Context

The contract stores amounts as `i128` in the token's smallest unit. JavaScript numbers lose precision above 2^53, and Postgres `bigint` stops at 2^63.

## Decision

Store amounts in a `text` column and return them as decimal strings in the API, for example `"250000000"` for 25 XLM. Convert to human units only in the frontend, using `bigint`.

## Consequences

- No rounding errors anywhere between the chain and the screen.
- Sums cannot be done with plain SQL `SUM` on text. Totals cast to `numeric` in a query, see [#6](https://github.com/remitsure/remitsure-backend/issues/6).
- Clients must not parse amounts with `Number`.
