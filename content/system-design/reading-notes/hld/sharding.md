# Sharding

## What is it

- Sharding is Horizontal [Partitioning](./partitioning.md) across separate Database servers, called **Shards**
- Each Shard holds a subset of rows.
- This is how writes and storages are scaled past the limits of one machine.

## How it works

- Every row has a **Shard Key**.
- System uses this field to decide which shard owns the row.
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

## v/s Replication

- Replication copies the same data to more machines.
    - helps reads and availability.
- Sharding gives each machine different data.
    - the only way to scale writes and total storage.
- Real systems usually do both.
    - Each Shard is a small replicated group.

## When to use it

- Data no longer fits on one machine, or will not fit soon.
- Write throughput exceed what one primary can absorb, even after tuning.
- Read replicas and Caching have already been tried, and the bottleneck is still the primary.
- You want failures to stay local, so one bad Shard affects only its own slice of users.

## How many Shards?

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

- A common technique is to create many more logical partitions than machines.
    - eg. 1024 logical partitions placed on 20 machines.
- Redis cluster uses a version of this idea with 16,384 fixed hash slots.
- When you add a machine later, move whole partition and never rehash individual keys.

## Sharding Strategies

- [Sharding Strategies](./sharding-strategies.md)

## Shard Key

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

### Choosing a Shard Key

- Choose Shard Key from the most frequent query, not from the data model.
    - For a chat system the main query is "load messages in this conversation". So, shard by `conversation_id`.
    - For an order system, the main query is "show this customer's orders". So, shard by `customer_id`.

## Failure Modes

### The hot Shard

- A good key spreads load evenly on average.
- A **Hot Key** is a single key that receives far more traffic than the others.
- eg. A famous account, a viral post, a flash sale item all create Hot Keys.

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

## Resharding

- Shards fill up and you need to move the data.
- With `hash(key)%N`, changing `N` from `10` to `11` moves about 10 of every 11 keys ($\equiv 91\%$ of the data).
- That is why systems use Consistent Hashing or fixed Logical Partitions instead.
- Either way, a migration copies data while it is being written.
- Plan for a double-write or change-capture phase, then a final switch of the routing table.

## Possible Problems

- **Cross-Shard Transactions**: A write that touches 2 Shards needs a distributed transaction or a design that avoids it.
- **Secondary Indexes**: An index local to each Shard makes lookups by other fields [Scatter-Gather](#scatter-gather-query). A global index avoids that, but every write then updates 2 places.
- **Unique IDs**: Auto-increment doesn't work across Shards, so you need an ID scheme that is unique everywhere.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/sharding-partitioning.md