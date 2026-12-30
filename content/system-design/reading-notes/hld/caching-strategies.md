# Caching Strategies

> The ways reads and writes can flow between an app, its cache and its database.

## Table of Contents

- [Cache-aside (lazy) Cache](#cache-aside-lazy-cache)
- [Read-through Cache](#read-through-cache)
- [Write-through Cache](#write-through-cache)
- [Write-back Cache (also called Write-behind)](#write-back-cache-also-called-write-behind)
- [Write-around Cache](#write-around-cache)
- [Sources](#sources)

## Cache-aside (lazy) Cache

- App reads Cache.
- On miss, it reads the Database and populates cache
- Generally a default choice

```mermaid
flowchart LR
    a[App]
    c[Cache]
    d[Database]

    a .- 1 .-> c
    c .- 2 .-> a
    a .- 3 .-> d
    d .- 4 .-> a
    a .- 5 .-> c
```

## Read-through Cache

- Cache itself loads from the Database on a miss
- Simpler app code
    - Cache library handles the load

```mermaid
flowchart LR
    a[App]
    c[Cache]
    d[Database]

    a .- 1 .-> c
    c .- 4 .-> a
    c .- 2 .-> d
    d .- 3 .-> c
```

## Write-through Cache

- data is written into the Cache and Database simultaneously.
- complete data consistency between the Cache and the Database.
- **read-after-write Consistency:** ensures that nothing gets lost in case of a disruption
- slower writes

```mermaid
flowchart LR
    a[App]
    c[Cache]
    d[Database]

    a .- 1 .-> c
    c .- 4 .-> a
    c .- 2 .-> d
    d .- 3 .-> c
```

## Write-back Cache (also called Write-behind)

- Data is written to Cache alone, and completion is immediately confirmed to the Client.
- Write to the Database is deferred
    - data is eventually written to the permanent storage at a later time.
    - at specified intervals, or
    - based on certain conditions, eg. when system needs some free space
- low-latency and high-throughput for write-intensive apps
- risk of data loss in case of crash because the only copy of the written data is in the Cache.
    - So, it needs Durability of its own.

```mermaid
flowchart LR
    a[App]
    c[Cache]
    d[Database]

    a .- 1 .-> c
    c .- 2 .-> a
    c .- 3 .-> d
    d .- 4 .-> c
```

## Write-around Cache

- Data is written directly to permanent storage, bypassing the Cache.
- reduces Cache being flooded with write operation that won't be subsequently re-read.
- read requests for recently written data will create a "cache miss" and must be read from slower storage and experiences higher Latency.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/caching.md
- https://www.designgurus.io/blog/caching-system-design-interview
