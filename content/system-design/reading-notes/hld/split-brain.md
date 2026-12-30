# Split Brain

> Two nodes that both believe they are the leader, so their data diverges.

## Table of Contents

- [What is it](#what-is-it)
- [How it works](#how-it-works)
    - [Example](#example)
- [The standard defenses](#the-standard-defenses)
- [Sources](#sources)

## What is it

- **Split brain**: two nodes that both believe they are the leader, with data that diverges.

## How it works

- A network partition is indistinguishable from a crash, and so is a long pause.
- When the node that was declared dead is still alive, it can keep acting.
- **Old leader coming back**: If the old leader was only cut off from the network and not really dead, it may keep accepting writes while the new leader does the same.

### Example

- Leader pauses for $15 s$ in garbage collection
- Followers miss heartbeats timeout is $10 s$
- Followers elect a new leader
- Old leader resumes and still believes it leads
- Two nodes accept writes: **split brain**

## The standard defenses

- **Quorum**. A majority must agree that a node is dead, so one observer with a bad network link cannot trigger a failover.
- [Consensus](./consensus.md) for leadership, such as Raft, so only a majority can elect a leader.
- [Leases](./leases.md), so a leader that cannot renew stops on its own.
- [Fencing Tokens](./fencing-tokens.md), so storage rejects the old leader's writes.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/heartbeats.md
- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/replication.md
- https://www.designgurus.io/course-play/grokking-system-design-fundamentals/doc/6422c970821b51691aba23e7
- https://www.designgurus.io/blog/data-replication-strategies-system-design
