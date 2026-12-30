# Fencing Tokens

> A number that grows with each grant, so a resource can reject writes from a holder that has been replaced.

## Table of Contents

- [What is it](#what-is-it)
- [How it works](#how-it-works)
    - [With a distributed lock](#with-a-distributed-lock)
    - [With leader election](#with-leader-election)
    - [Where the check happens](#where-the-check-happens)
- [Sources](#sources)

## What is it

- A **Fencing Token** is an epoch number that increases with each election and travels with every write.
- With a lock, the lock service issues an increasing number with each grant; the protected resource rejects operations with a stale token.
- Each new leader gets a higher term number, and storage rejects writes that carry an old one.
- Downstream systems reject writes carrying an older epoch
  - so the deposed leader cannot overwrite newer data in any system that checks it.
  - The old leader's late writes then fail safely.
- This is the only defense that actually prevents corruption.

## How it works

### With a distributed lock

```mermaid
sequenceDiagram
    participant W1 as Worker 1
    participant L as Lock store
    participant W2 as Worker 2
    participant R as Resource
    W1->>L: acquire, TTL 30s, token 33
    Note over W1: long pause:<br/>GC, or the network
    Note over L: TTL expires,<br/>the lock is free
    W2->>L: acquire, token 34
    W2->>R: write with token 34
    W1->>R: write with token 33
    R-->>W1: rejected: 34 was already seen
    Note over R: without the token,<br/>worker 1 would overwrite worker 2
```

### With leader election

```mermaid
flowchart TB
    O["Old leader, epoch 7,<br/>pauses for 15 seconds"]
    E["Cluster elects a new leader<br/>with epoch 8"]
    N["New leader writes<br/>with epoch 8"]
    S[("Storage remembers<br/>highest epoch: 8")]

    O --> E
    E --> N
    N --> S
    O -.->|"wakes up, writes<br/>with epoch 7"| S
    S -.->|"rejected: 7 is<br/>older than 8"| O
```

### Where the check happens

- The old leader cannot check its own status,
  - because it does not know it was paused.
- The storage or downstream service must check the epoch on every write.
- One requirement: The resource itself must store the highest token it has seen and compare it on every write. If the resource cannot do that, the lock cannot be made fully safe.
- **Detection is a guess**: so safety must come from the epoch, not from the timeout.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/distributed-locking.md
- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/leader-election.md
- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/heartbeats.md
- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/replication.md
- https://www.designgurus.io/course-play/grokking-system-design-fundamentals/doc/6422c970821b51691aba23e7
- https://www.designgurus.io/blog/data-replication-strategies-system-design
