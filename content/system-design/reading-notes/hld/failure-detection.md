# Failure Detection

> Nodes periodically say "I'm alive" so the system can tell a dead server from a slow one and react automatically.

## Table of Contents

- [What is it](#what-is-it)
    - [Failure Detector](#failure-detector)
- [When to use it](#when-to-use-it)
- [The timeout trade-off](#the-timeout-trade-off)
- [Match the timeout to the cost of the action](#match-the-timeout-to-the-cost-of-the-action)
- [Numbers](#numbers)
- [Failure Modes](#failure-modes)
    - [Two Leaders](#two-leaders)
    - [Adaptive detectors](#adaptive-detectors)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
    - [Cons](#cons)
- [Sources](#sources)

## What is it

- In a distributed system you can never directly observe that a remote node is dead.
- you can only observe that it has stopped talking. 
- Nodes send a [heartbeat](./heartbeat.md), a small periodic "still here" message, so that silence can be noticed.
- Miss enough of them and the node is declared failed, triggering failover, re-replication, or removal from the load balancer pool.

### Failure Detector

- The component that makes this decision is called a **failure detector**.
- It watches [heartbeats](./heartbeat.md) and gives a verdict for each node:
    - alive, or suspected dead. 
- Every failover, re-replication, and [leader election](./leader-election.md) in the design depends on that verdict, so its accuracy matters.

## When to use it

- Any pool of servers behind a [load balancer](./load-balancing.md)
    - health checks are [heartbeats](./heartbeat.md) in reverse: the monitor asks, the node answers
- **Cluster membership**: who is in the cluster right now, for sharding and rebalancing.
- Detecting a failed leader to trigger a new election.
- Workers that hold a task or a lock, so their work can be reassigned if they disappear.

## The timeout trade-off

> You are never observing death. You are observing silence, and choosing how long to wait before acting on it

- Too short
    - Slow-but-alive nodes are declared dead
    - false positives
    - needless failovers
    - flapping
- Too long
    - Real failures go unnoticed
    - requests keep routing to a dead node
- A live node can go silent for several seconds for ordinary reasons
    - a long garbage-collection pause, a saturated network link, a busy disk, or a virtual machine paused by its host.
- The timeout must be longer than the longest normal pause, with a margin.

## Match the timeout to the cost of the action

> Not every reaction to a missed heartbeat costs the same, so they should not share one timeout.

- **Cheap and reversible**: stop sending new requests to the node.
    - If the verdict was wrong, the node rejoins the pool a few seconds later.
    - A short timeout is fine here.
- **Expensive**: copy all of the node's data to other nodes, or elect a new leader.
    - If a node holds 2 TB and the verdict was wrong, you start copying 2 TB for nothing. 
    - Wait longer before you do this.

#### Example: HDFS

- HDFS is a clear example. 
- DataNodes send a heartbeat every 3 seconds by default, but the NameNode waits about ten and a half minutes by default before it declares one dead and re-replicates its blocks.
- A short restart should not trigger a full copy of a machine's data.

## Numbers

- The detection timeout is the heartbeat interval multiplied by the number of missed heartbeats allowed.
- See [Heartbeat](./heartbeat.md#numbers) for the worked numbers.

## Failure Modes

### Two Leaders

- A node declared dead may still be alive and keep acting, which leaves two leaders: [Split Brain](./split-brain.md).

#### Standard safety measures

- [Leases](./leases.md): a leader stops acting on its own when its lease runs out.
- [Fencing Tokens](./fencing-tokens.md): storage rejects the old leader's late writes.
- [Quorum](./quorum.md): a majority must agree that a node is dead.

### Adaptive detectors

- A fixed timeout ignores how the network actually behaves. 
- **Adaptive detectors** (like the phi accrual detector) adjust the threshold to observed network behavior instead of using a fixed timeout. 
    - The phi accrual detector keeps a history of the gaps between heartbeats.
    - From that history it computes how unlikely the current silence is, and it reports that as a suspicion score called phi. 
- Cassandra uses this detector, with a default threshold of 8. 
    - A phi of 8 means that, if past arrival times are a guide, a silence this long would occur by chance about once in 100 million times.

## Trade-offs

### Pros

- Simple, cheap, and works almost everywhere
- Gives a concrete detection time to reason about
- The centralized form is easy to operate

### Cons

- Cannot tell a crash from a partition or a pause
- Short timeouts cause false failovers; long ones leave traffic on dead nodes
- The coordinator itself needs a failure detector

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/heartbeats.md
