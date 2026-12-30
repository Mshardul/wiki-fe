# Shard Key

> The field that decides which shard owns a row.

## Table of Contents

- [What is it](#what-is-it)
- [How it works](#how-it-works)
    - [Scatter-Gather Query](#scatter-gather-query)
- [Choosing a Shard Key](#choosing-a-shard-key)
- [Sources](#sources)

## What is it

- Every row has a **Shard Key**.
- System uses this field to decide which shard owns the row.
- A **Shard Key** is a designated column within the Database table chosen to dictate data placement.
    - A unique numerical identifier assigned to each user often serves as the perfect key.
- For a single-shard query, the app must provide the exact key.
- The chosen key must possess high cardinality, meaning it contains Millions of entirely unique values.

## How it works

- Every query in a sharded system is one of 2 kinds
    - **Single-shard:** Query includes the Shard Key, so the router sends it to exactly one Shard.
    - **Scatter-Gather:** Query doesn't include the Shard Key, so the router sends it to every Shard and merges the result.

### Scatter-Gather Query

- costs more than it looks.
- uses work on every shard and its latency is set by the slowest Shard.
- Suppose each Shard has a 1% chance of a slow response.
- A Query that touches 20 shards waits on at least 1 slow shard with probability of $[1-(0.99^{20})] \equiv 18\%$
- A rare slow response on 1 machine becomes a common one across 20.
- Name the main Queries that become Scatter-Gather, and discuss how you serve them.
    - A common answer is a separate index or a search system built from a change stream.

## Choosing a Shard Key

- Choose Shard Key from the most frequent query, not from the data model.
    - For a chat system the main query is "load messages in this conversation". So, shard by `conversation_id`.
    - For an order system, the main query is "show this customer's orders". So, shard by `customer_id`.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/sharding-partitioning.md
- https://www.designgurus.io/blog/database-sharding-guide-2026
