# Replication Methods

> When a write counts as complete, relative to copying it to the replicas.

## Table of Contents

- [Synchronous Replication](#synchronous-replication)
- [Asynchronous Replication](#asynchronous-replication)
- [Semi-synchronous Replication](#semi-synchronous-replication)
- [Choosing between them](#choosing-between-them)
    - [Quick Comparison](#quick-comparison)
    - [Factors to Consider](#factors-to-consider)
- [Sources](#sources)

## Synchronous Replication

> Changes made to the primary are replicated to the replicas before the write is considered complete.

- the write waits until a replica confirms.
- **Safer**: no data loss on failover
- **Slower**: needs confirmation before marking committed.
- **Strong consistency**: change on primary is immediately present on the copies.
  - risk of losing data or of copies disagreeing is small.
- **Additional time**: round trip to the replica.

## Asynchronous Replication

> Changes are not replicated immediately. They are queued and applied to the replicas later.

- the write returns immediately and replicates in the background.
- **Faster**: immediate response.
  - primary never waits for confirmation from the replicas
- usually suitable for cross-region replication.
- **Additional delay**: a delay between the write on the primary and the update on the replicas
- **Eventually Consistent**: the copies can be temporarily inconsistent with the original
- A leader crash can lose the last few writes.

## Semi-synchronous Replication

- "wait for at least one replica" is a common middle ground.
  - Changes are replicated immediately to at least one replica, while the other replicas are updated asynchronously.

## Choosing between them

### Quick Comparison

| Replication | Write speed | Risk of losing an ack'd write | when a replica is down |
| --- | --- | --- | --- |
| Synchronous | Slowest | Lowest | Writes can stall |
| Asynchronous | Fastest | Highest | Writes continue |
| Semi-synchronous | In between | Low | Continues if one replica remains |

- Read the middle column first.
- If an acknowledged write must never be lost, but slower writes are acceptable -> **Synchronous Replication**,
- If the system must keep accepting writes through partial failures and a few seconds of stale (out-of-date) data is acceptable -> **Asynchronous Replication**

### Factors to Consider

- Criticality of Data
- Consistency Requirements
- System Throughput

---

## Sources

- https://www.designgurus.io/blog/data-replication-strategies-system-design
- https://www.designgurus.io/course-play/grokking-system-design-fundamentals/doc/6422c970821b51691aba23e7