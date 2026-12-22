# Trade-Offs Decision Guide

## Three Core Arguments

- nearly every trade-off below is one of 3 arguments
- Correctness v/s Latency
    - Strong vs Eventual Consistency
    - Synchronous vs Asynchronous
- Cost now v/s Cost later
    - Push v/s Pull fan-out
    - Normalize v/s Denormalize
- Simplicity v/s Flexibility
    - Monolith v/s Microservices
    - SQL v/s NoSQL

## Consistency: Strong v/s Eventual

- **Strong Consistency:** Every read sees the latest write
    - use for money, inventory, and anything where a wrong answer is worse than a slow one
- **Eventual Consistency:** Replicas converge over time, a read maybe briefly stale
    - use for feeds, counts, and profiles
- Pick the weakest the product tolerates, since weaker is faster and more available.

## Requests: Synchronous v/s Asynchronous

- **Synchronous:** the caller waits for the result
    - simpler, but couples the response time to the slowest step
- **Asynchronous:** caller returns immediately, work happens later (eg. via a "Queue")
    - use for slow or spiky work (email, encoding, notifications)
- Keep request path sync only for what the user reads right now, push everything else async.-

## Fan-out: Push v/s Pull

- **Push (fan-out on write):** Precompute and deliver into each recipient's view.
    - fast reads, but expensive for huge audiences ("Celebrity Problem")
- Pull (fan-out on read): Assemble the view on demand
    - cheap writes, slower reads.
- Hybrid: push for normal users, pull for few with massive following
    - realistic answers for feeds and timelines.

## Monolith v/s Microservices

- Monolith: one deployable unit
    - simpler to build, test, and operate
    - right default early on
- Microservices: independent services that scale and deploy separately
    - cost is real operational complexity (networking, observability, data consistency)
    - start with Monolith and split out services when team size and scale justify it.

## Replication: Synchronous v/s Asynchronous

- Synchronous Replication: A write waits for a replica to confirm
    - no data loss on failover, but higher write latency
- Asynchronous Replication: Write returns immediately, and replicates in the background.
    - fast, but a crash can lose the last few writes.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/trade-offs.md