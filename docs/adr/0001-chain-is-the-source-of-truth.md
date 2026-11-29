# 0001: The chain is the source of truth

Status: Accepted

## Context

The app needs lists, search and history: all payees in a category, every payment from a sender, a receipt by id. The contract cannot answer those cheaply. A backend database can, but if it ever disagrees with the chain, users would see the wrong state of their money.

## Decision

The backend never writes data that did not come from a contract event. It has no endpoints that change payees or remittances, holds no keys and never signs transactions. Users sign in their own wallet and send transactions straight to the contract. The backend only reads events and serves them.

## Consequences

- If the database is lost, it can be rebuilt from events, within the RPC retention window or from an archive source.
- Writes appear in the API a few seconds after the transaction, once the indexer polls. The frontend waits and refreshes.
- The backend cannot be used to steal funds or fake a receipt, because it has no authority on chain.
