# Replication Lag

> How far a replica is behind the primary, and what that does to reads and failover.

## Table of Contents

- [What is it](#what-is-it)
- [Reading from followers](#reading-from-followers)
    - [Probable Fixes](#probable-fixes)
- [Numbers](#numbers)
    - [Example](#example)
- [Sources](#sources)

## What is it

- **Replication lag** is how far a follower is behind the leader
- measured in time or in writes.
- Many databases (including MySQL and PostgreSQL) replicate asynchronously by default
    - the primary confirms the write first, then ships it to the replicas.
- The delay before a replica applies it is called **replication lag**.
- When the system is healthy, lag is often well under a second.
- Under a write burst, or while a replica recovers, it can grow to seconds or minutes.
- With asynchronous replication, the lag is also roughly the amount of data you lose if the leader dies and that follower is promoted.

## Reading from followers

- Replication lag also causes stale reads
    - a user updates their profile, the next page load reads from a follower, and the old value appears.

### Probable Fixes

- The fix must not depend on lag being small:
- Three standard fixes, each with a cost:
- Read from the primary after a write.
    - For example, route the writer's reads to the primary for a short window
    - is simple but adds load to the primary.
- Use a version token.
    - The client remembers the log position of its last write.
    - A replica serves the read only after it has applied that position, and otherwise the read waits or goes to the primary.
- Keep a session on one replica.
    - pin each user to one follower, so they never see data move backward in time.
    - This gives monotonic reads,
    - but the guarantee breaks when that replica fails.

## Numbers

### Example

- Assume the leader takes 2,000 writes per second.
- The writes at risk are the write rate times the lag:

| Lag       | Writes acknowledged but not yet on the follower |
| ----------- | ------------------------------------------------- |
| 50 ms     | 100                                             |
| 500 ms    | 1,000                                           |
| 5 seconds | 10,000                                          |

- Lag is not a fixed number. It grows during load spikes and while a follower is busy, which is exactly when failures are more likely.
- If the leader crashes and that follower is promoted, those writes are gone, even though the clients were told "saved".
- So "async replication" is not a complete answer.
- The complete answer states how much loss is acceptable for this data: "a lost like on a post is fine, a lost payment is not".

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/replication.md
- https://www.designgurus.io/course-play/grokking-system-design-fundamentals/doc/6422c970821b51691aba23e7
- https://www.designgurus.io/blog/data-replication-strategies-system-design
- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/consistency-models.md
