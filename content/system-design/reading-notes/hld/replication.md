# Replication

> Keep copies of data on multiple nodes so the system stays available when one fails, and so reads can scale.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
- [v/s Redundancy](#vs-redundancy)
    - [Active v/s Passive](#active-vs-passive)
    - [Focus on](#focus-on)
    - [Technically](#technically)
    - [Replication is not limited to databases](#replication-is-not-limited-to-databases)
- [Replication Models](#replication-models)
- [Replication Methods](#replication-methods)
- [Replication Lag](#replication-lag)
- [Failure Modes](#failure-modes)
    - [Failover with Asynchronous Replication](#failover-with-asynchronous-replication)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
    - [Cons](#cons)
- [Sources](#sources)

## What is it

- **Database replication** is the process of copying and synchronizing data from one database to one or more additional databases.
- The copies are called **Replicas**.
- It improves
  - **Availability**: if one node dies, others serve the data
  - **Fault Tolerance** / **Durability**: the data survives a single failure
  - **Read throughput** / **Scalability**: reads spread across replicas
- Replication **does not**
  - **Scale writes**, because every follower must apply every write and so does as much write work as the leader.
    - To scale writes, you need [Sharding](./sharding.md)

## When to use it

- **Almost always**. Any data you cannot afford to lose should live on more than one machine.
- **Read-heavy workloads**, where followers can serve reads the leader does not need to handle.
- Systems that need to keep running when a node, a rack, or a whole zone fails.
- Serving users in several regions, where a nearby replica cuts read latency.

## v/s Redundancy

### Active v/s Passive

- **Redundancy** is usually **passive**.
  - Backup component waits in case of a failure and does no work in normal operation.
- **Replication** is **active**.
  - All the copies are used in some way, whether for spreading read load or for recovery.

### Focus on

- **Redundancy** is about the **reliability and availability** of the **overall system**.
- **Replication** is about the **availability and integrity** of the **data**
  - ie, keeping the data complete and correct.

### Technically

- **Redundancy** might mean **identical backup** systems or components.
- **Replication** means **distributing and synchronizing data** across systems.

### Replication is not limited to databases

- **Kafka** replicates each partition across several brokers (the servers that store Kafka data).
- **HDFS**, the Hadoop file system, replicates every block to multiple nodes
- **Object stores** (eg. **S3**) replicate objects across regions.
- [**Consensus algorithms**](./consensus.md) (eg. **Raft** and **Paxos**), which let several servers agree on the same sequence of changes, replicate a state machine rather than a table.
- **Redundancy**, meanwhile, applies to any component at all
  - a spare server, a second power supply, a standby load balancer, another data center.
- So the line between them is not "components versus databases".
  - **Redundancy** is spare capacity, usually idle until something fails, while
  - **Replication** is several synchronized copies of data or state, normally all in use.
- A passive standby database is **Redundancy**. Three brokers each holding the same Kafka partition are **Replication**.

## Replication Models

more on [Replication Models](./replication-models.md)

## Replication Methods

more on [Replication Methods](./replication-methods.md)

## Replication Lag

- A follower can fall behind the leader, which causes stale reads and lost writes on failover.
- See [Replication Lag](./replication-lag.md).

## Failure Modes

### Failover with Asynchronous Replication

```mermaid
flowchart TD
    A[Leader acknowledges writes 1 to 1000]
    B[Follower has applied writes 1 to 900]
    C[Leader crashes or is cut off]
    D[Follower promoted to new leader]
    E[old leader returns and still accepts writes]
    F[Writes 901 to 1000 are lost]
    G[Split brain: two leaders]

    A --> B
    B ---> C
    C ---> D
    C ---> E
    D ---> F
    E ---> G
```

#### Two things go wrong here

- the **lost tail of writes**
- **Old leader coming back**, which leaves two leaders: [split brain](./split-brain.md).

#### The standard defenses

- Synchronous or semi-synchronous replication to at least one follower,
  - and failover promotes a follower that confirmed every acknowledged write.
- [Consensus](./consensus.md) for leadership, and [fencing tokens](./fencing-tokens.md) on writes.

## Trade-offs

### Pros

- **Improves availability**: Replication ensures that if one part of the system fails, others can take over
- **Improves read scaling**: Reads go to the replicas which can be scaled independently.
- **Preparing for Disaster Recovery**: In case of a disaster, extra copies of data ensure that the information is safe and the system can recover quickly.
- Durability across node failures
- **Nearby replicas cut read latency**: By keeping copies close to where they're needed, it makes access faster and more efficient.

### Cons

- Replication lag causes stale reads
- Failover and conflict handling add complexity
- Synchronous replication slows every write

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/replication.md
- https://www.designgurus.io/course-play/grokking-system-design-fundamentals/doc/6422c970821b51691aba23e7
- https://www.designgurus.io/blog/data-replication-strategies-system-design
