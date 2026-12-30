# Trade-Offs Decision Guide

> The common either-or choices, and what decides each one.

## Table of Contents

- [Three Core Arguments](#three-core-arguments)
- [Consistency: Strong v/s Eventual](#consistency-strong-vs-eventual)
- [Requests: Synchronous v/s Asynchronous](#requests-synchronous-vs-asynchronous)
- [Fan-out: Push v/s Pull](#fan-out-push-vs-pull)
- [Monolith v/s Microservices](#monolith-vs-microservices)
- [Replication: Synchronous v/s Asynchronous](#replication-synchronous-vs-asynchronous)
- [Sources](#sources)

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
- **Eventual Consistency:** Replicas converge over time, a read may be briefly stale
    - use for feeds, counts, and profiles
- Pick the weakest the product tolerates, since weaker is faster and more available.
- more on [Consistency Models](./consistency-models.md)

## Requests: Synchronous v/s Asynchronous

- **Synchronous:** the caller waits for the result
    - simpler, but couples the response time to the slowest step
- **Asynchronous:** caller returns immediately, work happens later (eg. via a "Queue")
    - use for slow or spiky work (email, encoding, notifications)
- Keep request path sync only for what the user reads right now, push everything else async.
- more on [Message Queue](./message-queue.md)

## Fan-out: Push v/s Pull

- **Push (fan-out on write):** Precompute and deliver into each recipient's view.
    - fast reads, but expensive for huge audiences ("Celebrity Problem")
- Pull (fan-out on read): Assemble the view on demand
    - cheap writes, slower reads.
- Hybrid: push for normal users, pull for few with massive following
    - realistic answers for feeds and timelines.

## Monolith v/s Microservices

- Start with a monolith, and split out services when team size and scale justify it.
- more on [Monolith v/s Microservices](./monolith-vs-microservices.md)

## Replication: Synchronous v/s Asynchronous

- Synchronous Replication: A write waits for a replica to confirm
    - no data loss on failover, but higher write latency
- Asynchronous Replication: Write returns immediately, and replicates in the background.
    - fast, but a crash can lose the last few writes.
- more on [Replication Methods](./replication-methods.md)

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/trade-offs.md
