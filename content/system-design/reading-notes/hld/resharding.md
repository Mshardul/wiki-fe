# Resharding

> Moving data between shards when they fill up or fall out of balance.

## Table of Contents

- [What is it](#what-is-it)
    - [The Rebalancing Process](#the-rebalancing-process)
- [How it works](#how-it-works)
- [Logical v/s Physical Sharding](#logical-vs-physical-sharding)
- [Sources](#sources)

## What is it

- Shards fill up and you need to move the data.

### The Rebalancing Process

- A perfectly Distributed Database eventually becomes unbalanced over time.
- **Rebalancing** is the technical process of moving Millions of data records from a full server to an empty server.
- Moving massive amounts of data consumes critical network bandwidth and server processing power.

## How it works

- With `hash(key)%N`, changing `N` from `10` to `11` moves about 10 of every 11 keys ($\equiv 91\%$ of the data).
- That is why systems use [Consistent Hashing](./consistent-hashing.md) or fixed Logical Partitions instead.
- Either way, a migration copies data while it is being written.
- Plan for a double-write or change-capture phase, then a final switch of the routing table.

## Logical v/s Physical Sharding

- A common technique is to create many more logical partitions than machines.
    - eg. 1024 logical partitions placed on 20 machines.
- Redis cluster uses a version of this idea with 16,384 fixed hash slots.
- When you add a machine later, move whole partitions and never rehash individual keys.
- Modern Distributed Databases rarely map one data partition directly to one physical server.
- Instead, they utilize **Logical Shards**.
- A **Logical Shard** is a designated virtual chunk of data.
- A **Physical Shard** is the actual Hardware Server.
- eg. Dividing the entire app dataset into 1000 logical shards, that might only possess 4 physical servers at the beginning, placing 250 logical shards onto each physical server.
- This separation layer makes adding new hardware significantly easier.
- To add a new shard, simply select a few logical shards from the existing servers and migrate them to the new server.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/sharding-partitioning.md
- https://www.designgurus.io/blog/database-sharding-guide-2026
