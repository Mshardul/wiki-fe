# Caching

> Store the results of expensive work close to where they are needed, so repeated reads are fast and cheap.

## What is Caching

- A Cache is a fast, usually in-memory store that hold copies of data so that future requests can be served without hitting the slower source of data (eg. Database, a file system, downstream service, a remote web service)
- trades a small amount of memory and some risk of staleness for large gains in read latency and throughput.
- can be used for various types of data (eg. webpages, Database queries, API responses, images, videos)
- can be implemented in various ways
  - eg. in-memory caching, disk caching, database caching, CDN caching

## Why it works

- the reason this pays off is the size of the gap it skips.
- a main memory reference is about $100\ ns$ and an SSD random read is about $100\ \mu s$
- so, a Cache hit avoids something roughly `~100x` slower.

## When to use it

- Read-heavy workloads where the same data is requested often.
- Expensive read (complex queries, downstream calls, heavy computation)
- data that tolerates being slightly stale (profiles, product catalogs, feeds)
- hot keys that would otherwise overload the data store.

## Where Caches live

- Client-side (Browser, App Memory)
- CDN or Edge (static assets)
- Application or Service Layer (in-process or shared eg. Redis, Memcached)
- DB Layer (Query and Buffer Caches)

> a request can pass through several of these so explicitly mention the layer you mean.

## Types of Caching

### In-Memory Caching

- stores data in main memory of the computer
- faster access than disk storage
- useful for frequently accessed data that can fit into the available memory.
- commonly used for caching API responses, session data, and web page fragments
- techniques include using a cache library (eg. Redis, Memcached) or implementing custom caching logic within the app code.

### Disk Caching

- stores data on the hard disk.
- slower than main memory, but faster than retrieving data from a remote source.
- useful for data that is too large to fit in memory or for data that needs to persist between app restarts.
- commonly used for caching Database queries and file system data.

### Database Caching

- stores frequently accessed data in the Database itself
- reduces the need to access external storage
- useful for data that is stored in a Database and frequently accessed by multiple users.
- techniques include Database query Caching, result set Caching.

### CDN Caching

- stores data on a distributed network of servers.
- reduces Latency of accessing data from remote locations.
- useful for data that is accessed from multiple locations around the world
- generally used for images, videos, and other static assets
- commonly used for content delivery networks (CDNs) and large-scale web apps.

### DNS Caching

- used in the Domain Name System (DNS) to store the results of DNS queries for a period of time.
- improves performance of the DNS system by reducing number of requests made to DNS Servers.

## Caching Strategies

### Cache-aside (lazy) Cache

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

### Read-through Cache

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

### Write-through Cache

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

### Write-back Cache

- Data is written to Cache alone, and completion is immediately confirmed to the Client.
- Write to the Database is done based on certain conditions
  - eg. when system needs some free space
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

### Write-behind Cache

- similar to [Write-back Cache](#write-back-cache)
- data is written to the Cache and acknowledged to the app immediately
  - but it is not immediately written to the permanent storage.
- write operation is deferred
  - data is eventually written to the permanent storage at a later time.
- data is written to permanent storage at specified intervals.

### Write-around Cache

- Data is written directly to permanent storage, bypassing the Cache.
- reduces Cache being flooded with write operation that won't be subsequently re-read.
- read requests for recently written data will create a "cache miss" and must be read from slower storage and experiences higher Latency.

## Cache Eviction

- When the Cache is full, something must go
- Common [Caching Eviction](./cache-eviction.md) policies
  - Least Recently Used (LRU)
  - Least Frequently Used (LFU)
  - First-In First-Out (FIFO)
  - TTL-based Expiry

## Sizing

> Think in terms of Miss Rate, not Hit Rate

- Going from `95%` to `99%` sounds small, but it's actually `5x` less Database load.
- imagine 10,000 read requests per second
  - `90%`: 10,000 Database requests per second
  - `95%`: 500 Database requests per second
  - `99%`: 100 Database requests per second
  - `99.9%`: 10 Database requests per second
- 2 things follow
  - Last few points of Hit Ratio are worth far more than first `90%`.
  - A Cache is a load-shedding device before it is a Latency device.
    - Database must still be able to survive the misses.
- Hit Ratio depends on how much of the working set fits in the Memory.

## Cache Performance Metrics

- **Hit Rate:** percentage of requests that are served by the cache, without accessing the original source.
- **Miss Rate:** percentage of requests that are not served by the cached, and needed to be fetched from the original source.
- **Cache Size:** amount of memory or storage allocated for Cache.
- **Cache Latency:** time it takes to access data from the Cache.

## Failure Modes

### Cache Stampede

- When a hot key expires, every request that wanted it, misses at the same moment.
  - and all of them hit the Database together.

#### 3 standard fixes

- **Request Coalescing:** one request loads the value and rest wait for it.
  - cheap and effective
  - adds a lock on the hot path
- **Staggered TTLs:** add a small random offset to each expiry so keys do not expire together.
  - trivial to do
  - solves the synchronized case
  - doesn't solve a single very hot key.
- **Early recomputation:** refresh value slightly before it expires, in the background.
  - best latency
  - more machinery

### Missing Keys

- cache miss for a key that doesn't exist
- answered with a negative Cache entry or a Bloom Filter.

### Cold Cache

- A cold Cache after a restart
- which is why we should never restart every Cache node at once.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/caching.md
- https://www.designgurus.io/blog/caching-system-design-interview
