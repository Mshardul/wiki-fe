# Sharding

> Split the rows of a database across separate servers, so writes and storage can grow past one machine.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
    - [The Problem with single Database](#the-problem-with-single-database)
    - [The Shift to Horizontal Scaling](#the-shift-to-horizontal-scaling)
- [How it works](#how-it-works)
    - [The Routing Layer](#the-routing-layer)
- [v/s Replication](#vs-replication)
- [Shard Key](#shard-key)
- [Sharding Strategies](#sharding-strategies)
- [Resharding](#resharding)
- [Numbers](#numbers)
    - [Working Example](#working-example)
- [Failure Modes](#failure-modes)
    - [The hot Shard](#the-hot-shard)
    - [Complex Database Joins](#complex-database-joins)
    - [Distributed Transactions](#distributed-transactions)
    - [Secondary Indexes and Unique IDs](#secondary-indexes-and-unique-ids)
- [Sources](#sources)

## What is it

- Sharding is Horizontal [Partitioning](./partitioning.md) across separate Database servers, called **Shards**
- Each Shard holds a subset of rows.
- Each server operates its own hardware and manages only its specific assigned portion of the data.
- This is how writes and storage are scaled past the limits of one machine.

## When to use it

- Data no longer fits on one machine, or will not fit soon.
- Write throughput exceeds what one primary can absorb, even after tuning.
- Read replicas and Caching have already been tried, and the bottleneck is still the primary.
- You want failures to stay local, so one bad Shard affects only its own slice of users.

### The Problem with single Database

- A Traditional Database lives on a single physical server.
- When the dataset grows, the standard approach is Vertical Scaling.
- One machine can only grow so far: see [Vertical Scalability](./vertical-scalability.md).

### The Shift to Horizontal Scaling

- Instead of building one massive machine, connect many machines together.
- Database Sharding is the ultimate realization of Horizontal Scaling for persistent data storage.

## How it works

- Every row has a **Shard Key**, which decides the Shard that owns it.
- A Router, a Client library, or the Database itself turns the key into a Shard.

```mermaid
flowchart LR
    A[app]
    D{route by `shard_key`}
    S1[Shard 1]
    S2[Shard 2]
    S3[Shard 3]

    A ---> D
    D ---> |Keys A-H| S1
    D ---> |Keys I-P| S2
    D ---> |Keys Q-Z| S3
```

### The Routing Layer

- When the app needs to read a specific data row, it must know exactly which physical server holds that exact row.
- The system requires a highly deterministic set of rules to route data accurately.
- To establish these routing rules, the architecture introduces an intermediate software component.
- This dedicated component sits directly between the app code and the DB cluster, commonly known as **The Routing Layer**.
- When an incoming query arrives, the routing layer intercepts it immediately.
- The routing software then runs a specific mathematical calculation to determine the correct hardware destination.
- Once the software calculates the exact server address, it forwards the query directly to that specific machine.

## v/s Replication

- Replication copies the same data to more machines.
    - helps reads and availability.
- Sharding gives each machine different data.
    - the only way to scale writes and total storage.
- Real systems usually do both.
    - Each Shard is a small replicated group.

## Shard Key

- A query with the Shard Key goes to one Shard; without it, to every Shard.
- See [Shard Key](./shard-key.md).

## Sharding Strategies

- [Sharding Strategies](./sharding-strategies.md)

## Resharding

- Shards fill up and fall out of balance, and the data has to move.
- See [Resharding](./resharding.md).

## Numbers

- Size the Shard count from both Storage and Writes, then take the larger.

### Working Example

- Assume the system must
    - hold 20TB, growing to 40TB.
    - must absorb 50,000 Writes per second at peak.
- Assume one Shard is comfortable with 2TB and 5,000 writes per second.

| Constraint | Calculation | Shards needed |
| --- | --- | --- |
| Storage (today) | $\frac{20TB}{2TB}$ | $10$ |
| Storage (after growth) | $\frac{40TB}{2TB}$ | $20$ |
| Peak Writes | $\frac{50,000}{5,000}$ | $10$ |

## Failure Modes

### The hot Shard

- A good key spreads load evenly on average.
- A **Hot Key** is a single key that receives far more traffic than the others.
- eg. A famous account, a viral post, a flash sale item all create Hot Keys.
- A **Data Hotspot** occurs when one single Shard receives drastically more traffic than the others.
- Hotspots almost always happen with poor shard key choices.
- Fixing a Hotspot requires aggressive data migration and constant system monitoring.
    - carefully analyze data access patterns to prevent these isolated hardware failures.

#### Standard fixes

1. Key Salting
- Append a small suffix (eg. [0-9]) to the Hot Key so its writes spread over multiple (10, here) keys.
- These keys hash to multiple (up to 10, here) Shards.
- Reads must gather all (10 keys) and combine the results.

2. Separate handling
- detect the few Hot Keys and route them to a dedicated path.
- eg. a counter in memory that flushes to the Database periodically.

3. Caching
- For keys that are hot for reads, put a [Cache](./caching.md) in front.
- So most reads never reach the Shards.

### Complex Database Joins

- Joining data across different Database tables becomes incredibly difficult.
- The router must fetch data from both servers and combine it manually.
- This manual combination requires massive processing power and causes slow app response times.

### Distributed Transactions

- A Transaction strictly ensures that multiple Database operations succeed together or fail together as a single unit.
    - guarantees perfect data consistency.
- **Cross-Shard Transactions**: A write that touches 2 Shards needs a distributed transaction or a design that avoids it.
- Coordinating a transaction across multiple physical servers requires complex distributed protocols.
- The routing layer must ask all involved servers to carefully prepare for the data write, and must wait for confirmation messages from every single server.
- These distributed protocols slow down Database write operations significantly due to network latency.

### Secondary Indexes and Unique IDs

- **Secondary Indexes**: An index local to each Shard makes lookups by other fields [Scatter-Gather](./shard-key.md#scatter-gather-query). A global index avoids that, but every write then updates 2 places.
- **Unique IDs**: Auto-increment doesn't work across Shards, so you need an ID scheme that is unique everywhere.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/sharding-partitioning.md
- https://www.designgurus.io/blog/database-sharding-guide-2026
