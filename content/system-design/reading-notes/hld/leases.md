# Leases

> A lock or an authority that expires on its own unless its holder renews it.

## Table of Contents

- [What is it](#what-is-it)
- [How it works](#how-it-works)
- [Sources](#sources)

## What is it

- A **Lease** is a lock that expires on its own after a fixed time unless the holder renews it.
- Most [distributed locks](./distributed-locking.md) are really leases.
- A leader can hold one too: it holds its authority only for a fixed time and must renew it.

## How it works

- When the lease runs out, the leader stops acting on its own, even if nobody tells it.
  - This depends on clocks that drift only a small, bounded amount.
- Long jobs renew the lease while they work.
- A common choice is to renew at about a third of the TTL, so one missed renewal is not fatal.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/distributed-locking.md
- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/heartbeats.md
