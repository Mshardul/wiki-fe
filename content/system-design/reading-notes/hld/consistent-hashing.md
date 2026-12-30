# Consistent Hashing

> Distribute keys across nodes so that adding or removing a node moves as little data as possible.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
    - [When not to use it](#when-not-to-use-it)
- [How it works](#how-it-works)
    - [The Hash Ring](#the-hash-ring)
    - [Impacts Scalability](#impacts-scalability)
- [Virtual nodes](#virtual-nodes)
    - [Unevenness](#unevenness)
    - [Physical Machine](#physical-machine)
- [Replication on the ring](#replication-on-the-ring)
- [Numbers](#numbers)
    - [Example: Think in keys moved](#example-think-in-keys-moved)
- [Failure Modes](#failure-modes)
    - [The cascade without Virtual Nodes](#the-cascade-without-virtual-nodes)
- [Where it is used](#where-it-is-used)
- [Sources](#sources)

## What is it

- Traditional hashing (often using a simple modulo formula) works by mapping each key to one of a fixed number of buckets or servers.
- compute something like `server_index = hash(key) % N` (with `N` being the number of servers).
- This method is straightforward and works great as long as `N` stays the same.
- Traditional hashing struggles when the system needs to grow or shrink.
- adding or removing one node remaps almost every key, causing a storm of data movement and cache misses.
- Consistent hashing fixes this so that a change affects only a small slice of keys.

## When to use it

- A **distributed cache**, where every moved key becomes a cache miss.
- A **partitioned data store**, where every moved key means data copied across the network.
- Any cluster that grows, shrinks, or loses nodes without warning.
- **Sticky routing**, where the same user or session should keep reaching the same server.

### When not to use it

- If the node count never changes, plain modulo hashing is simpler and just as even.
- Consistent hashing pays off only when nodes come and go.

## How it works

- Map both nodes and keys onto a ring (a hash space treated as a circle).
- A key belongs to the first node found by moving clockwise from the key's position.
- When a node is added or removed, only the keys between it and the previous node on the ring move.
- Every other key stays where it is.
- In code, the ring is a sorted array of node positions.
- To find a key's owner, hash the key and binary search for the first position at or after it, wrapping to the start if needed.
- With `V` positions on the ring, a lookup costs `O(log V)`, which is a few microseconds at most.

### The Hash Ring

- was invented to fix this rehashing problem.
- Instead of mapping keys to a fixed number of servers, it maps both keys and servers onto a virtual circle called the **hash ring**.
- Think of the hash values arranged in a circle. Each server is hashed to a position on this circle.
- When a key needs storing, we hash the key to find its spot on the circle, then go clockwise to the next server on the ring; that server stores the key.

### Impacts Scalability

- scaling becomes much smoother
    - **Minimal movement**: If a server joins or leaves, only keys in that server’s slice of the ring need to move (instead of reassigning everything).
    - **Balanced load**: Using [virtual nodes](#virtual-nodes) helps prevent any one server from getting overloaded, keeping the distribution even.

## Virtual nodes

- A plain ring can distribute load unevenly, and removing a node moves all its keys onto one neighbor.
- The fix is virtual nodes. Each physical node is placed at many points on the ring.
- This smooths the distribution and spreads a departed node's keys across many others.

### Unevenness

- The unevenness is large without them.
- With 10 nodes placed at one random point each, the expected largest gap on the ring is about 2.9 times the fair share.
- That node gets almost three times the keys of an average node.
- Giving each node many positions, commonly tens to a few hundred, averages those gaps out.

### Physical Machine

- Virtual nodes also handle machines of different sizes.
- A server with twice the memory gets twice the virtual nodes, and so about twice the keys.

## Replication on the ring

- To store each key on more than one node, walk clockwise from the key and take the first R distinct physical nodes.
- Dynamo calls this list the preference list.
- The word "distinct" matters.
    - With virtual nodes, two consecutive positions may belong to the same machine, and two copies on one machine are not real redundancy.

## Numbers

### Example: Think in keys moved

- Question: when the node count changes, what fraction of keys move?
- Assume 100 million keys on 10 nodes, and add an 11th node.

| Scheme | Fraction of keys that move | Keys moved |
| --- | --- | --- |
| hash(key) % N, N from 10 to 11 | about 10 in 11 | about 91 million |
| Consistent hashing | about 1 in 11 | about 9 million |
| The minimum possible | 1 in 11, only the new node's share | about 9 million |

- With modulo, a key stays put only when `hash % 10` and `hash % 11` happen to agree (about 1/11). So almost everything moves.
- Consistent hashing moves only the keys the new node takes over, which is the minimum any scheme could achieve.
- In a cache, this is the difference between losing `9%` of the hot set and losing `91%` of it.
- The second case sends almost the full read load to the database at once.
- That is the [cache stampede](./cache-stampede.md) on a cluster-wide scale.

## Failure Modes

### The cascade without Virtual Nodes

```mermaid
flowchart TD
    A["4 Nodes; each at 25% load"]
    B["Node C carries Node B's additional load (50% now)"]
    C["Node D carries Node C's additional load (75% now)"]
    D["..."]

    A -. "[Node B fails]" .-> B
    B -. "[Node C overloads and fails]" .-> C
    C -. "[This repeats]" .-> D
```

- Each failure doubles or triples the load on one neighbor, so the failures move around the ring one node at a time.
- With virtual nodes, B's many small arcs are owned next by many different nodes.
- Each survivor takes a small share, about a third more load in this four-node example instead of double.

## Where it is used

- Distributed caches (for example Memcached clients), partitioned data stores (Cassandra and other Dynamo-style stores), and load balancers that need sticky, even distribution.
- Two alternatives are worth knowing by name.
    - **Rendezvous hashing** scores every node for each key and picks the highest score, with no ring at all.
    - **Jump consistent hash** needs no stored ring and is very fast, but it assumes nodes are numbered and removed only from the end.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/consistent-hashing.md
- https://www.designgurus.io/blog/consistent-hashing-vs-traditional-hashing
