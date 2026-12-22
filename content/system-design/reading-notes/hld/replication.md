# Replication

> Keep copies of data on multiple nodes so the system stays available when one fails, and so reads can scale.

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
- **Consensus algorithms** (eg. **Raft** and **Paxos**), which let several servers agree on the same sequence of changes, replicate a state machine rather than a table.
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

- **Replication lag** is how far a follower is behind the leader
- measured in time or in writes.
- With asynchronous replication, the lag is also roughly the amount of data you lose if the leader dies and that follower is promoted.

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
- **Old leader coming back**: If the old leader was only cut off from the network and not really dead, it may keep accepting writes while the new leader does the same.
  - That is **split brain**. two nodes that both believe they are the leader, with data that diverges.

#### The standard defenses

- Synchronous or semi-synchronous replication to at least one follower,
  - and failover promotes a follower that confirmed every acknowledged write.
- Consensus for leadership, such as Raft, so only a majority can elect a leader.
- Fencing: each new leader gets a higher term number, and storage rejects writes that carry an old one.

## Reading from followers

- Replication lag also causes stale reads
  - a user updates their profile, the next page load reads from a follower, and the old value appears.
- Three standard fixes, each with a cost:
  - Read your own writes from the leader
    - for a short time after a user writes, send that user's reads to the leader.
    - This is simple, but it adds load on the leader.
  - Version tracking
    - the client remembers the log position of its last write.
    - A follower serves the read only once it has caught up to that position.
  - Monotonic reads
    - pin each user to one follower, so they never see data move backward in time.

## Trade-offs

### Pro

- **Improves availability**: Replication ensures that if one part of the system fails, others can take over
- **Improves read scaling**: Reads go to the replicas which can be scaled independently.
- **Preparing for Disaster Recovery**: In case of a disaster, extra copies of data ensure that the information is safe and the system can recover quickly.
- Durability across node failures
- **Nearby replicas cut read latency**: By keeping copies close to where they're needed, it makes access faster and more efficient.

### Con

- Replication lag causes stale reads
- Failover and conflict handling add complexity
- Synchronous replication slows every write

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/replication.md
- https://www.designgurus.io/course-play/grokking-system-design-fundamentals/doc/6422c970821b51691aba23e7
- https://www.designgurus.io/blog/data-replication-strategies-system-design
