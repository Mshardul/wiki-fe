# Sharding Strategies

> The rules that map a row to a shard, and what each one is good at.

## Table of Contents

- [Range-based Sharding](#range-based-sharding)
- [Hash-based Sharding](#hash-based-sharding)
- [Consistent Hashing](#consistent-hashing)
- [Directory-based Sharding](#directory-based-sharding)
- [Geo-based Sharding](#geo-based-sharding)
- [Sources](#sources)

## Range-based Sharding

- Rows are cut into ordered ranges, and each range is one shard.
  - eg. [A-M], [N-Z]
- best for Range and Time Scans, as it keeps neighboring keys together.
  - eg. orders from last week, logs from one hour
- easily leads to uneven data distribution.
- Watch out for hot ranges and uneven load.
  - eg. Shard by timestamp and every write lands on the newest shard while the rest sit idle.
- To add a new Shard, just split 1 range.

## Hash-based Sharding

- Hash the key to choose a Shard.
  - eg. `hash(key) % N`
- best for: point lookups and fixed shard count.
- practically eliminates the dangerous hotspot problem.
- hard to do range queries.
- [Resharding](./resharding.md) (Eg adding new server) is costly.
- Spreads writes evenly.

## Consistent Hashing

- Has only a ring (with both keys and nodes) to limit data movement.
- best for: Point lookups, changing machines
- Most complex to implement.
- more on [Consistent Hashing](./consistent-hashing.md)

## Directory-based Sharding

- A lookup service maps specific shard keys to specific Database servers.
- provides total granular control over exact data placement.
- easy to move data between servers by simply updating the central lookup table.
- best when: A few keys are hotter than the rest.
- The directory becomes a critical dependency.
- to find a record, the app must query the lookup table first.

## Geo-based Sharding

- rows live near the users.
- best for: Regional rules, regional latency.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/sharding-partitioning.md
- https://www.designgurus.io/blog/database-sharding-guide-2026
