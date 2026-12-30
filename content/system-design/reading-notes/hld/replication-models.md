# Replication Models

> Which nodes accept writes, and how the others get them.

## Table of Contents

- [Single leader (primary-replica)](#single-leader-primary-replica)
- [Multi leader](#multi-leader)
- [Leaderless (quorum)](#leaderless-quorum)
- [Sources](#sources)

## Single leader (primary-replica)

- Writes go to the leader, replicate to followers
- Simple and default.
- The leader is a write bottleneck.

## Multi leader

- Several nodes accept writes
- **Higher write availability**: fits writes from several regions that must each stay fast.
- **requires Conflicts Resolution**: two leaders can change the same row at the same time.

## Leaderless (quorum)

- Reads and writes hit a quorum of nodes.
- **Tunable consistency**: send each write to several nodes and use a quorum to decide what counts as committed.
- More client complexity
- eg. Cassandra

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/replication.md