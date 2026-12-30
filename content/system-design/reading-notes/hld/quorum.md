# Quorum

> Require a minimum number of replicas to agree before a read or write counts.
> So the System stays correct when some nodes are down.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
- [How it works](#how-it-works)
- [Tuning R and W](#tuning-r-and-w)
- [Numbers](#numbers)
    - [Failures](#failures)
    - [Latency](#latency)
- [Failure Modes](#failure-modes)
    - [Overlap is not Linearizability](#overlap-is-not-linearizability)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
    - [Cons](#cons)
- [Sources](#sources)

## What is it

- With `N` replicas of a piece of data, a quorum system requires `W` replicas to acknowledge a write and `R` replicas to answer a read.
- If `R + W > N`, every read set overlaps every write set by at least one node
    - so a read always reaches at least one replica that has the latest acknowledged write. 
- This is how leaderless stores like Dynamo and Cassandra offer tunable consistency.
- A **Quorum** is the minimum group whose answer counts.
- The most common one is a majority, more than half of the nodes.

## When to use it

- Leaderless or multi-leader replication where you still want read-your-writes behavior.
- Any coordination task where two halves of a partitioned cluster must not both proceed.
- Data that must survive the loss of a replica without waiting for a failover.
- Systems where some operations need fresh reads and others need fast ones, from the same store.

## How it works

- Typical setup, N = 3, W = 2, R = 2:
```
Write "x=5" --> [Replica A: ack] [Replica B: ack] [Replica C: slow, ignored]
Read "x"    --> [Replica B: x=5] [Replica C: x=old]  --> newest version wins
```
- The read touches at least one replica (B) that saw the write, and version numbers or timestamps pick the newest value.
- For a write, the coordinator usually sends it to all `N` replicas and waits for the first `W` acknowledgments. 
- For a read, it waits for `R` answers.

## Tuning R and W

- The rule is not arbitrary. 
- `R + W > N` is exactly the condition that forces the two sets to share a replica:
```mermaid
flowchart TB
    
    W["Write, W = 2"] 
    R["Read, R = 2"]
    OV["2 + 2 > 3,<br/>so overlap is guaranteed"]

    A["Replica A"]
    B["Replica B"]
    C["Replica C"]
    
    W --> A
    W --> B
    R --> B
    R --> C
    B -.->|"B is in both sets,<br/>so read cannot miss write"| OV
```

| Configuration | Effect |
| --- | --- |
| W = N, R = 1 | Fast reads, slow and fragile writes |
| W = 1, R = N | Fast writes, slow reads |
| W = 2, R = 2 (N = 3) | Balanced; the common default |
| R + W <= N | No overlap guarantee: eventual consistency, but lower latency |

## Numbers

> Failures Tolerated (how many failures the Quorum survives), and
> Latency (how slow it is)

### Failures

- A **Write** succeeds while at least $W$ replicas are up
- So, **writes** tolerate $N - W$ failures.
- **Reads** tolerate $N - R$. 
- A majority quorum of $N = 2f + 1$ nodes tolerates $f$ failures
- 4 nodes tolerate no more failures than three (1 for both), but there are more machines to fail and to pay for. 
- That is why quorum clusters use odd sizes.

### Latency

- Coordinator waits for $W$ answers.
- So, a **Write** is as fast as the $W^{th}$ fastest replica. 
- Work it out
    - 3 replicas answer in 2 ms, 3 ms and 40 ms, 
    - because the third is in a garbage collection pause. 
    - With W = 2, the write takes 3 ms. 
    - With W = 3, it takes 40 ms. 
    - A quorum hides one slow replica, and $W = N$ makes every write as slow as the slowest one.
- Placement changes this. 
    - If the three replicas sit in three regions, any two of them include a remote one. 
    - Every quorum write then pays at least one cross-region round trip, tens of milliseconds or more.

## Failure Modes

### Overlap is not Linearizability

- $R + W > N$ promises that a **Read** reaches a replica that has the **Write**.
- It does not promise that the system behaves like a single copy.


#### Case1: The sloppy quorum.

- When home replicas are unreachable, some Dynamo-style stores accept the write on other nodes instead.
- Those nodes keep it as a hint and hand it back later (hinted handoff).
- The **Write** counts $W$ acknowledgments, but not from the home replicas.

```mermaid
flowchart TB
    Wr["Write x=5, W=2<br/>this client cannot reach B or C"]
    A[("Replica A<br/>x=5")]
    D[("Fallback node D<br/>hint: x=5")]

    Wr --> A
    Wr --> D

    Rd["Read x, R = 2"]
    B[("Replica B<br/>x=old")]
    C[("Replica C<br/>x=old")]
    Res["Read returns the old value:<br/>no replica in common"]
    
    Rd --> B
    Rd --> C
    B --> Res
    C --> Res
```

#### Case2: A Failed Write can still appear

- If a **Write** reaches one replica and then fails, the client sees an error, but the value stays there.
- Later reads may return it.

#### Case3: Concurrent writes need a winner

- 2 **Writes** to the same key both reach a Quorum. 
- **Last-writer-wins** by timestamp drops one of them.

#### Case4: Reads can go backward

- During a **Write** in progress, one read may see the new value and the next read the old one.
- unless the store repairs replicas before it answers.

## Trade-offs

### Pros

- Tunable consistency vs latency per operation
- Tolerates node failures without losing correctness
- No single leader bottleneck

### Cons

- Latency set by the slowest node in the quorum
- $R + W > N$ still is not full Linearizability under sloppy quorums or concurrent writes
- Requires versioning and conflict resolution (vector clocks, last-writer-wins)

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/quorum.md