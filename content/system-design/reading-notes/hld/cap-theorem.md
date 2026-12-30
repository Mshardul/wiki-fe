# CAP Theorem

> In a distributed system, when a network partition happens, you can keep either consistency or availability, not both.

## Table of Contents

- [CAP Theorem](#cap-theorem)
  - [Table of Contents](#table-of-contents)
  - [What is it](#what-is-it)
    - [The Terms](#the-terms)
    - [Example](#example)
    - [The misconception about "pick 2"](#the-misconception-about-pick-2)
  - [When to use it](#when-to-use-it)
  - [PACELC](#pacelc)
  - [When to make the Choice](#when-to-make-the-choice)
  - [Trade-offs](#trade-offs)
  - [Sources](#sources)

## What is it

- formalized by Eric Brewer in 2000, and later proven by Gilbert and Lynch in 2002.
- It says that a distributed data store can provide at most two of three guarantees. 
    - **Consistency**: every read sees the latest write, or an error.
        - equivalent to having a single up-to-date copy of the data, even though the system may have many physical replicas.
    - **Availability**: every request gets a non-error response, even if stale.
        - The system stays responsive.
    - **Partition tolerance** means the system keeps working despite dropped/delayed messages between nodes.
- Because **network partitions are unavoidable** in practice, partition tolerance is a given
- so the real choice during a partition is between consistency and availability.

### The Terms

- In the theorem, these words are narrower than in everyday use. 
- **Consistency** is the strictest kind: the system behaves as if there were only one copy of the data (aka **Linearizability**). 
- **Availability** is that every request reaching a working node gets a real answer, not an error. 
- A **network partition** is a failure where nodes are still running but cannot reach each other.

### Example

- Imagine you have two database nodes, A and B, both storing a user's bank balance.
- They sync by replicating writes to each other over the network.
- Now the network between A and B fails. 
- A customer hits node A and writes "balance = $100." 
- Before that write can replicate, another customer hits node B and reads the balance.
- Node B has two choices:
    - Return the old balance (from before the failed replication)
        - The system stays available, but it's not consistent
        - A says 100, B says the old balance.
    - Refuse to respond (because it can't verify it has the latest data). 
        - The system stays consistent, but it's not available
        - the customer gets an error.

### The misconception about "pick 2"

- Most explanations of CAP stop at "pick two out of three." This framing is actively misleading, and interviewers know it.
- Here's why: **partition tolerance is not optional.**
- So in practice, the real CAP trade-off is much narrower:
    - **When a partition happens, do you choose consistency or availability?**
- Systems that pick consistency under partition are called **CP systems**. 
    - refuse to serve requests from nodes that can't be verified to have up-to-date data. 
    - Users get correctness, but might get errors during network issues.
- Systems that pick availability under partition are called **AP systems**. 
    - keep serving requests even when nodes are out of sync, accepting that different clients might see different values temporarily. 
    - Users get uptime, but might get stale reads.

## When to use it

- CAP is not a component you add to a design.
- It is a way to reason about one decision: what each operation does when replicas cannot reach each other. 
- Reach for it when:
    - Data is replicated across machines or regions, and a write must reach more than one copy.
    - You choose a database and must explain how it behaves during a failure.
    - Some data is costly to get wrong: balances, inventory, seat bookings, unique usernames.
    - The design spans several regions, where links between regions can fail.

## PACELC

- PACELC extends CAP to normal operation, where the choice is between latency and consistency.
- more on [PACELC](./pacelc-theorem.md)

## When to make the Choice

- Choose per operation, not per database
- In a ticketing system, 
    - the final seat booking is **CP**: two users must never buy the same seat, so a replica that cannot confirm the booking refuses it. 
    - The event page, the seat map and the reviews are **AP**: a seat map that is a few seconds old is harmless, because the booking step checks again.
- Many stores support this directly. Within one region
    - DynamoDB lets each read ask for a strongly consistent result or an eventually consistent one. 
    - Cassandra lets each query set its own consistency level. 
- So the useful sentence is not "we use a CP database". It is "this operation refuses during a partition, and that one answers with stale data, for these reasons".

## Trade-offs

| Situation | CP | AP |
| --- | --- | --- |
| During a partition | Some requests fail or wait | Every working node answers, some answers are stale |
| After the partition | Nothing to repair | Conflicting writes must be merged |
| Normal-operation latency | Higher: writes wait for other replicas | Lower: write to one nearby replica |
| Good fit | Balances, inventory, bookings, locks | Feeds, carts, counters, presence |

--- 

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/cap-theorem.md
- https://www.designgurus.io/blog/system-design-interview-basics-cap-vs-pacelc
