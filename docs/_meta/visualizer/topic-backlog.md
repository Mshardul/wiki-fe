---
role: reference
created: 2026-11-12
last_updated: 2027-01-01
status: active
---

# Visualizer Topic Backlog

Mechanism ("Inside X") visualizers still to build, for engineers with 5+ years. Each topic gets a happy path plus 2–3 scenarios that diverge from it, checked against source and benchmarks when built. Remove a topic when it ships.

## With scenarios

### Kafka consumer rebalance

**Happy path:** a group's consumers each own some partitions, process records, and commit offsets.

1. Adding one consumer. Why does the whole group pause under the eager protocol, and what does cooperative rebalancing change?
2. Processing takes longer than `max.poll.interval.ms`. Why does the consumer get kicked out and loop through rebalances?
3. More consumers than partitions. Why do some sit idle?

## Picked, scenarios not written

Chosen 2026-11-11; scenarios are written once this list is final.

1. Retries, timeouts and retry storms
2. Idempotency keys
3. Linux page cache and container memory
4. Python memory that never shrinks
5. Goroutine leaks and channels
6. The Postgres lock queue behind ALTER TABLE
7. Replication lag and read-your-writes
8. PgBouncer transaction pooling
9. Kafka delivery semantics
10. The outbox pattern / dual writes
11. Raft leader election and quorum
12. Liveness vs readiness probes
13. HPA autoscaling lag
14. Deadlocks
15. N+1 queries and ORM lazy loading
16. Tail latency under fan-out
17. Utilization vs latency (queueing)
18. HTTP caching and CDNs (Cache-Control, ETag, Vary)
19. Clock skew and last-write-wins
20. Streaming windows, watermarks and late events
21. Token streaming (SSE) through proxies
22. WebSocket reconnect storms
23. Hot partitions (DynamoDB and other sharded stores)
24. Postgres as a job queue: FOR UPDATE SKIP LOCKED
