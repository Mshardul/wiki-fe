# PACELC Theorem

> What a system gives up during a partition, and what it gives up the rest of the time.

## Table of Contents

- [What is it](#what-is-it)
- [4-letter Classification](#4-letter-classification)
    - [PA/EL](#pael)
    - [PA/EC](#paec)
    - [PC/EL](#pcel)
    - [PC/EC](#pcec)
- [Where it is used](#where-it-is-used)
    - [PA/EL systems](#pael-systems)
    - [PA/EC systems](#paec-systems)
    - [PC/EC systems](#pcec-systems)
- [Sources](#sources)

## What is it

- introduced by Daniel Abadi in 2010 as an extension to CAP.
- CAP only describes behavior during a partition.
- Most real systems trade some **Consistency** for **lower latency** even when there is **no partition**.
- The name itself encodes the full framework:
    - if there is a **Partition (P)**, choose between **Availability (A)** and **Consistency (C)** — just like [CAP](./cap-theorem.md) says.
    - **Else (E)** (normal operations), choose between **Latency (L)** and **Consistency (C)**.

## 4-letter Classification

- PACELC gives a 4-letter classification for any distributed database:

### PA/EL

- Chooses availability during partitions, and lower latency otherwise.
- Maximum responsiveness, weakest consistency.

### PA/EC 

- Chooses availability during partitions, but prioritizes consistency in the normal case.
- A common "best of both worlds" position.

### PC/EL

- Chooses consistency during partitions, but optimizes for latency otherwise. 
- Rare in practice.

### PC/EC

- Chooses consistency in both cases. 
- Maximum correctness, but pays in latency and availability.

## Where it is used

### PA/EL systems

> availability and low latency- "high availability no matter what" family

- originally designed for systems where taking a write matters more than being immediately consistent.
- eg. Amazon's shopping cart and Facebook's inbox
- During a partition, these systems keep accepting writes on both sides, reconciling conflicts later. 
- In the normal case, they acknowledge writes as soon as one replica has them, giving you single-digit millisecond latency.
- default choice when: 
    - availability is business-critical, 
    - writes should never fail, and
    - the application can tolerate eventual consistency
- eg. social feeds, shopping carts, session storage, IoT telemetry.
- Used in **Cassandra**, **Amazon DynamoDB**, and **Riak**

### PA/EC systems

> availability during partitions, consistency otherwise - "have it both ways" systems

- Used in **MongoDB** (default configuration), **CockroachDB** (many configurations)
- optimize for consistency in the normal case but let you keep serving writes when things go wrong.

#### MongoDB

- runs with a primary and secondaries. 
- All writes go to the primary and replicate asynchronously to the secondaries. 
- In the normal case, strong consistency if you read from the primary (EC).
- During a network partition where the primary is isolated, MongoDB elects a new primary on the majority side and keeps taking writes
    - accepting that some unreplicated writes on the old primary will be lost (PA).
- MongoDB also gives you knobs
    - You can configure write concern ("acknowledge on majority") and read concern ("read from majority") to move yourself toward PC/EC — at the cost of latency.
    - Most distributed databases give you these knobs now; the default configuration tells you where the designers think most applications should live.

### PC/EC systems

> consistency in both cases - "correctness above all" family

- designed for use cases where stale or inconsistent data is worse than no data.
- During a partition, these systems refuse to serve reads from nodes that can't verify they're up-to-date. 
- In the normal case, they wait for writes to reach a quorum of replicas before acknowledging, which adds latency but guarantees that any read afterward sees the write.
- default choice when: 
    - correctness is non-negotiable, and
    - the application can tolerate occasional unavailability.
- eg. distributed locks, service discovery, configuration storage, financial ledgers.
- Used in **Google Bigtable**, **HBase**, and **Apache ZooKeeper**

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/cap-theorem.md
- https://www.designgurus.io/blog/system-design-interview-basics-cap-vs-pacelc