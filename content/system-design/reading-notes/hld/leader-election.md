# Leader Election

> Pick one node to be in charge of a task or a data partition, and pick a new one automatically when it fails.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
    - [When not to use it](#when-not-to-use-it)
- [How it works](#how-it-works)
- [Failover](#failover)
    - [The Timeout is the Outage](#the-timeout-is-the-outage)
    - [The Zombie Leader](#the-zombie-leader)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
    - [Cons](#cons)
- [Sources](#sources)

## What is it

- It's very simple when exactly one node makes the decisions
    - ordering writes to a partition, 
    - running a scheduled job exactly once, 
    - coordinating a cluster. 
- **Leader Election** is the mechanism by which a group of nodes agrees on who that one node is, and re-agrees when the Leader dies. 
- The other nodes are followers: they copy the Leader's decisions and wait to take over.

## When to use it

- `Single-writer-per-partition` Databases
    - eg. Kafka partition leaders, primary replicas
- "Exactly one node should do this" jobs
    - eg. cron scheduling, compaction, cluster rebalancing.
- Coordinators in distributed transactions and cluster managers.

### When not to use it

- Skip it when the work does not need one decision-maker. 
- If any node can safely handle any request, because the work is split by key or every operation is idempotent, there is nothing to elect. 
- Each leader you add is one more failover to design, test and explain.

## How it works

- Modern systems rarely implement election from scratch. 
- They 
    - either use a [**Consensus Protocol**](./consensus.md) directly.
        - eg. Raft, Paxos, ZAB
    - or lean on a coordination service that already runs one.

```mermaid
flowchart LR
    N1[Node 1]
    N2[Node 2]
    N3[Node 3]
    ZK[(ZooKeeper / etcd)]
    
    N1 -->|create ephemeral lock| ZK
    N2 -->|watch the lock| ZK
    N3 -->|watch the lock| ZK
    ZK -->|Node 1 holds it: leader| N1
```
- Each candidate tries to create the same **ephemeral key**; whoever succeeds is **leader**.
- An **ephemeral key** is one that the service deletes when its owner's session ends.
- The key is tied to a session kept alive by heartbeats, so if the leader dies, the key vanishes and the watchers race to elect a successor.
- The coordination service itself accepts a write only when a majority quorum of its servers agrees, so two partitions cannot each elect their own leader.

## Failover

### The Timeout is the Outage

- A follower cannot see that a leader has died.
- It can only see that the leader has gone silent.
- So every election starts with a timeout, and that timeout is most of the outage:
    - Leader crashes
    - Followers hear no heartbeat for the whole timeout
    - A follower becomes a candidate and asks for votes
    - A majority votes yes: new leader, epoch + 1
    - Clients retry and find the new leader

#### The numbers

- The documented `etcd` defaults are a $100 ms$ heartbeat and a $1,000 ms$ election timeout.
- A crashed leader there means at least one second with no leader, plus the vote and the client retries.
- If the leader instead holds a coordination service session with a $10 s$ timeout, the gap is at least 10 seconds. 
- At $5,000 Writes per second$, a $10 s$ gap is $50,000 Writes$ that must wait, be retried, or fail.

#### Analysis

- A shorter timeout is not free. 
- The timeout must be longer than the normal pauses of a healthy leader
    - garbage collection, a busy disk, a slow network. 
- If a pause exceeds the timeout,
    - the cluster elects a new leader that it did not need. 
- Each such false failover causes its own short outage. 

#### Raft

- Raft also randomizes each node's election timeout (the Raft paper suggests $150-300 ms$)
- so followers do not all become candidates at once and split the vote.

> the timeout trades recovery time against false failovers.

### The Zombie Leader

- A **Leader** that is merely slow (a long garbage collection pause, or a brief network failure) may believe it is still leader after a successor has been elected

#### The Fix: A fencing token

- Every write carries the election's epoch number, and storage rejects older ones.
- See [Fencing Tokens](./fencing-tokens.md).

## Trade-offs

### Pros

- **Simple reasoning**: one decision-maker per scope
- No conflicting concurrent writes
- Well-supported by off-the-shelf tools
    - eg. ZooKeeper, etcd

### Cons

- Leader caps throughput for its scope, and its loss stops writes until failover
- Failover window means brief unavailability
- [Split brain](./split-brain.md) if done without [Quorum](./quorum.md) and [Fencing](./fencing-tokens.md).

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/leader-election.md
