# Write-ahead Log

> Record every change to an append-only log before applying it, so a crash never loses acknowledged data.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
- [How it works](#how-it-works)
- [Why it is fast](#why-it-is-fast)
- [The acknowledgment point is the fsync](#the-acknowledgment-point-is-the-fsync)
    - [The Cost](#the-cost)
- [Checkpoints and recovery time](#checkpoints-and-recovery-time)
- [Numbers](#numbers)
    - [fsync policy](#fsync-policy)
    - [Recovery time](#recovery-time)
- [Failure Modes](#failure-modes)
    - [Acknowledging before fsync](#acknowledging-before-fsync)
    - [Torn write](#torn-write)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
    - [Cons](#cons)
- [Where it is used](#where-it-is-used)
- [Sources](#sources)

## What is it

- Updating data structures in place is fragile
    - crash mid-update and the structure is corrupt.
- A write-ahead log reverses the order.
- First append a description of the change to a sequential log and flush it to disk.
- Only then apply the change to the real data structures, which can even sit in memory.
- After a crash, replay the log and you are back to the last change that reached the log on disk.
- The client is acknowledged after step 1, not step 3.
- That is what makes a crash survivable and why the write is fast

## When to use it

- Any store that acknowledges writes and must keep them after a crash or power loss.
- Systems that hold their **main state in memory** but must **survive a restart**.
- **Replication**, where followers need an ordered stream of every change.
- Designs where the history of changes is itself useful, for audit or replay.

## How it works

```mermaid
flowchart LR
    CH["Change"]
    L["Write-ahead log<br/>a sequential disk write"]
    CL["Client"]
    ST["Data files and<br/>in-memory state"]
    X["Crash before step 3"]

    CH -->|"1. append and fsync"| L
    L -->|"2. acknowledge"| CL
    L -->|"3. apply, later"| ST
    X -.->|"in-memory state is lost"| ST
    L -->|"on restart, replay from<br/>the last checkpoint"| ST
```

## Why it is fast

- Sequential appends are the fastest thing a disk can do.
    - which is why WALs make systems both safer and faster.
- The client is acknowledged after one sequential write instead of many random ones.
- A single change to a table might touch the row's page and three index pages, in four different places on disk.
- The WAL turns that into one append at the end of one file.
- The random page writes happen later, in the background, and many changes to the same page are combined into one write.

## The acknowledgment point is the fsync

- A WAL is only as durable as its fsync policy.
- The question is not "do you have a log?"
- It is "when you tell the client the write is saved, has the log reached the disk?"

### The Cost

- The cost of fsync depends on the device.
- It ranges from tens of microseconds on drives with power-loss protection to several milliseconds on others.

## Checkpoints and recovery time

- Periodic checkpoints persist the current state so recovery only replays the log tail, and older log segments can be truncated.
- The checkpoint interval sets the recovery time.

## Numbers

### fsync policy

> Assuming 1 millisecond per fsync

- fsync on every commit (one at a time)
    - On power loss, nothing ack-ed can be lost.
    - about 1,000 commits per second.
- Group commit (eg. 50 commits per fsync)
    - On power loss, nothing ack-ed can be lost.
    - about 50,000 commits per second.
    - is generally the standard answer to the cost.
    - Commits that arrive at nearly the same moment share one fsync.
    - Each client is ack-ed only after that shared fsync returns.
    - Durability stays the same, and Throughput scales with the batch size.
    - The cost is a little added latency per commit.
- fsync once per second
    - On power loss, loses up to about 1 second of writes.
    - is a real, documented setting.
    - Redis's append-only file defaults to `appendfsync everysec`, which can lose about 1 second of writes.
    - PostgreSQL's `synchronous_commit=off` also gives up the last few commits in exchange for speed, without corrupting the database.

### Recovery time

- eg. Assume the system writes $50 MB$ of log per second and checkpoints every $5 mins$.
    - Five minutes is PostgreSQL's default `checkpoint_timeout`,
    - although PostgreSQL also checkpoints sooner when the log grows past its `max_wal_size` limit.
- A crash just before a checkpoint leaves about $50 MB x 300secs = 15 GB$ of log to replay.
- More frequent checkpoints shorten recovery,
- but each checkpoint writes many data pages, which competes with live traffic.

## Failure Modes

### Acknowledging before fsync

#### Pattern

1. Write arrives
2. Append to the log (OS memory).
3. Client told: Saved
4. Power fails before fsync.
5. On restart, the log ends before this write.
6. An acknowledged write is gone.

### Torn write

- related to [Acknowledging before fsync](#acknowledging-before-fsync)
- power fails in the middle of appending a log record,
- so the last record is only partly on disk.
- WAL records carry a checksum,
- so recovery detects the broken final record and stops there.
- If the system fsyncs before every acknowledgment,
    - that record was never acknowledged,
    - so dropping it is correct.

## Trade-offs

### Pros

- **Durability:** acknowledged writes survive crashes
- Sequential I/O makes writes fast
- The log doubles as a replication and audit stream

### Cons

- Every write hits disk twice (log now, data later)
- Log grows without bound unless checkpointed and truncated
- `fsync` frequency is a real latency vs durability knob

## Where it is used

- **Most databases:** PostgreSQL's WAL, MySQL's redo log, the memtable-plus-WAL design in [LSM](./lsm-tree.md) stores (Cassandra, RocksDB, BigTable).
- **Replication:** the log of changes is exactly what you ship to replicas (Postgres streaming replication, MySQL binlog).
- **Kafka generalizes the idea:** the log itself is the product, and consumers are just replayers.
- **Event sourcing:** application state defined as the replay of an event log.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/write-ahead-log.md
