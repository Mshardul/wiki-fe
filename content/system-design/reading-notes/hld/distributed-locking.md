# Distributed Locking

> Mutual exclusion across machines: make sure at most one process in the whole system does a thing at a time.

## Table of Contents

- [What is it](#what-is-it)
    - [Typical uses](#typical-uses)
- [When to use it](#when-to-use-it)
- [How it works](#how-it-works)
- [Efficiency v/s correctness](#efficiency-vs-correctness)
- [Sizing the TTL](#sizing-the-ttl)
- [The safety problem](#the-safety-problem)
    - [The Fixes](#the-fixes)
- [Choosing an implementation](#choosing-an-implementation)
    - [Redis `SET NX` + TTL](#redis-set-nx--ttl)
    - [ZooKeeper / `etcd` ephemeral nodes](#zookeeper--etcd-ephemeral-nodes)
    - [Database row lock or unique constraint](#database-row-lock-or-unique-constraint)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
    - [Cons](#cons)
- [Sources](#sources)

## What is it

- A **MutEx** protects a resource within one process; 
- a **Distributed Lock** protects it across a fleet. 
    - The lock lives in a shared store that all contenders can see.
- Most distributed locks are really [leases](./leases.md): locks that expire unless the holder renews them.

### Typical uses

- stop two workers from processing the same job, 
- prevent double-booking of a seat or a room, 
- guard a migration so it runs once. 

## When to use it

- Expensive work that should not run twice.
    - eg. rebuilding a report or a search index.
- A resource that two writers must never change at the same moment
    - eg. a seat or a file.
- One-time operations across a fleet
    - eg. a migration, a cleanup job, a cache warm-up.
- Only after simpler tools fail.

## How it works

- Acquire by atomically creating a record that expires:
```
SET lock:room-42 owner=worker-7 NX PX 30000   -- only if not exists, TTL 30s
    OK      -> you hold the lock, do the work, then DEL (only if still owner)
    nil     -> someone else holds it, back off and retry
```
- The TTL is the crucial part
    - without it, a crashed holder keeps the lock forever and nobody else can take it. 
    - With it, you get the opposite hazard: the lock can expire while a slow holder is still working. 
        - Long jobs [renew the lease](./leases.md#how-it-works) while they work.

## Efficiency v/s correctness

- Ask what the lock is for. 
- There are only two answers
    - **Efficiency:** The lock saves work. 
        - If two holders run at once, the cost is wasted effort.
        - eg. a report computed twice.
        - a single Redis node is enough. 
            - If it fails now and then, a job runs twice, and that is acceptable
    - **Correctness:** The lock protects data. 
        - If two holders run at once, data is corrupted.
        - eg. one seat sold to two people.
        - no lease alone is enough.

## Sizing the TTL

#### The Numbers

- Assume a job takes $5 secs$ at the 99th percentile and the TTL is 30 seconds.
- That looks like 25 seconds of margin.
- The margin is consumed by anything that stops the holder without its knowledge.
    - eg. a long garbage collection pause, a virtual machine paused by its host, or a network delay between the holder and the resource.
- **Low TTL:** worker is assumed "crashed" earlier
    - In case of actual crash, we can give the lock to the new worker early.
    - If its not a crash and the worker is just slow, same lock is given to 2 workers now.
- **High TTL:** worker is assumed "crashed" later
    - In case of actual crash, we have to wait longer in order to declare worker "crashed"
    - If its not a crash and the worker is just slow, we actually give worker more time to respond.

## The safety problem

- A lock with a timeout can be held by two workers at once. 
- If the holder pauses (garbage collection, slow I/O) past the TTL, the lock expires and a second worker acquires it: now two workers believe they hold the lock.
- The **fencing token** is what makes that survivable.

### The Fixes

- Check **ownership** on release so you never delete someone else's lock.
- [**Consensus**](./consensus.md)**-backed locks**
    - the lock is replicated via a quorum, with sessions kept alive by heartbeats, so losing one lock server does not lose the lock. 
    - The session still expires after a pause, so this alone does not stop two holders.
    - eg. ZooKeeper, etcd, Chubby
- **Fencing tokens:** 
    - the protected resource rejects writes from a stale lock holder.
    - This is the only defense that actually prevents corruption.
    - See [Fencing Tokens](./fencing-tokens.md).

## Choosing an implementation

### Redis `SET NX` + TTL

- Simple and fast;
- fine when the lock is an efficiency optimization, not a correctness guarantee

#### Redlock

- acquires the lock on a majority of independent Redis nodes.
- It removes the single Redis node as a point of failure.
- It still depends on timing assumptions.
- whether it is safe for correctness locks is a known debate.

### ZooKeeper / `etcd` ephemeral nodes

- Stronger: quorum-replicated, session-based, ordered; 
- use when correctness depends on the lock

### Database row lock or unique constraint

- Often the simplest correct answer if all contenders already share the database

## Trade-offs

### Pros

- Simple model: one holder at a time
- Prevents duplicate expensive work
- Works across services that share no database

### Cons

- A lease can still have two holders after a pause
- The lock store is another dependency on the hot path
- A crashed holder blocks the work until the TTL expires

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/distributed-locking.md
