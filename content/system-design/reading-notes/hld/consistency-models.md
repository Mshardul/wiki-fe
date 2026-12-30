# Consistency Models

> The contract for what a read is allowed to return when data is replicated and being written concurrently.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
- [The spectrum](#the-spectrum)
- [Models](#models)
    - [Linearizable](#linearizable)
    - [Sequential](#sequential)
    - [Causal](#causal)
    - [Read your writes](#read-your-writes)
    - [Monotonic reads](#monotonic-reads)
    - [Eventual](#eventual)
- [Think in anomalies, not in model names](#think-in-anomalies-not-in-model-names)
- [Failure Modes](#failure-modes)
    - [Replication Lag](#replication-lag)
- [Trade-offs](#trade-offs)
- [Sources](#sources)

## What is it

- A **Consistency Model** defines how up to date and ordered reads are across replicas.
- A **Replica** is one copy of the data on one machine. 
- Stronger models are easier to reason about but cost latency and availability. 
- Weaker models are faster and more available but can return stale or out-of-order data.
- Every model answers the same question: once a write has happened, which later reads must reflect it, and in what order?

## When to use it

- Any time data is copied to more than one machine: read replicas, multi-region databases, or caches.
- When a user reads data they have just written, such as a profile edit or a new post.
- When you decide whether a read goes to the primary or to any replica.
- When the question says users must "always" or "never" see something.

## The spectrum

```mermaid
flowchart LR
    L["Linearizable<br/>every read sees latest write"]
    SQ["Sequential<br/>everyone sees same order"]
    CA["Causal<br/>related writes stay in order"]
    EV["Eventual<br/>replicas converge eventually"]
    C1["More coordination:<br/>higher latency, less availability"]
    C2["Less coordination:<br/>lower latency, more availability"]

    L ---> SQ
    SQ ---> CA
    CA ---> EV
    L -.-> C1
    EV -.-> C2
```

## Models

### Linearizable

- strong
- Every read sees the most recent write, as if there were one copy

### Sequential

- All clients see operations in the same order, and each client's own operations keep their order.
- a read may not see the latest write.

### Causal

- Operations that are causally related are seen in order;
- unrelated ones may differ.

### Read your writes

- A client always sees its own writes

### Monotonic reads

- A client never sees data move backward in time

### Eventual

- Replicas converge over time; a read may be stale until they do

## Think in anomalies, not in model names

| Anomaly the user sees | Example | Weakest model that prevents it |
| --- | --- | --- |
| Own write disappears | Edit a bio, refresh, see the old bio | Read your writes |
| Time goes backward | Comment count shows 12, then 10 | Monotonic reads |
| Effect before cause | A reply appears before its question | Causal |
| Two buyers win one item | The last ticket is sold twice | Linearizable, on that one write |

## Failure Modes

### Replication Lag

- A replica that has not yet applied a write returns stale data.
- See [Replication Lag](./replication-lag.md) for the delay and its fixes.

## Trade-offs

| Property | Stronger models | Weaker models |
| --- | --- | --- |
| Reasoning | Behaves like one copy | Every reader must handle stale or reordered data |
| Latency | Writes or reads wait for coordination | Read or write any nearby replica |
| During a partition | The minority side stops serving | Every side keeps serving |
| Cost | More round trips, often a single leader | Conflict handling and merge logic |

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/consistency-models.md