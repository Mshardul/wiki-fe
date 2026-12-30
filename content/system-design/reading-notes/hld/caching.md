# Caching

> Store the results of expensive work close to where they are needed, so repeated reads are fast and cheap.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
- [How it works](#how-it-works)
- [Where Caches live](#where-caches-live)
- [Types of Caching](#types-of-caching)
    - [In-Memory Caching](#in-memory-caching)
    - [Disk Caching](#disk-caching)
    - [Database Caching](#database-caching)
    - [CDN Caching](#cdn-caching)
    - [DNS Caching](#dns-caching)
- [Caching Strategies](#caching-strategies)
- [Cache Eviction](#cache-eviction)
- [Cache Performance Metrics](#cache-performance-metrics)
- [Numbers](#numbers)
- [Failure Modes](#failure-modes)
    - [Cache Stampede](#cache-stampede)
    - [Missing Keys](#missing-keys)
    - [Cold Cache](#cold-cache)
- [Sources](#sources)

## What is it

- A Cache is a fast, usually in-memory store that hold copies of data so that future requests can be served without hitting the slower source of data (eg. Database, a file system, downstream service, a remote web service)
- trades a small amount of memory and some risk of staleness for large gains in read latency and throughput.
- can be used for various types of data (eg. webpages, Database queries, API responses, images, videos)
- can be implemented in various ways
    - eg. in-memory caching, disk caching, database caching, CDN caching

## When to use it

- Read-heavy workloads where the same data is requested often.
- Expensive read (complex queries, downstream calls, heavy computation)
- data that tolerates being slightly stale (profiles, product catalogs, feeds)
- hot keys that would otherwise overload the data store.

## How it works

- the reason this pays off is the size of the gap it skips.
- a main memory reference is about $100\ ns$ and an SSD random read is about $100\ \mu s$
- so, a Cache hit avoids something roughly `~100x` slower.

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

- stores data on a distributed network of servers: see [Content Delivery Network](./content-delivery-network.md).

### DNS Caching

- used in the Domain Name System (DNS) to store the results of DNS queries for a period of time.
- improves performance of the DNS system by reducing number of requests made to DNS Servers.

## Caching Strategies

- How reads and writes flow between the app, the cache and the database: cache-aside, read-through, write-through, write-back and write-around.
- See [Caching Strategies](./caching-strategies.md).

## Cache Eviction

- When the Cache is full, an eviction policy decides what to remove.
- See [Cache Eviction](./cache-eviction.md).

## Cache Performance Metrics

- **Hit Rate:** percentage of requests that are served by the cache, without accessing the original source.
- **Miss Rate:** percentage of requests that are not served by the cache, and needed to be fetched from the original source.
- **Cache Size:** amount of memory or storage allocated for Cache.
- **Cache Latency:** time it takes to access data from the Cache.

## Numbers

> Think in terms of Miss Rate, not Hit Rate

- Going from `95%` to `99%` sounds small, but it's actually `5x` less Database load.
- imagine 10,000 read requests per second
    - `90%`: 1,000 Database requests per second
    - `95%`: 500 Database requests per second
    - `99%`: 100 Database requests per second
    - `99.9%`: 10 Database requests per second
- 2 things follow
    - Last few points of Hit Ratio are worth far more than first `90%`.
    - A Cache is a load-shedding device before it is a Latency device.
        - Database must still be able to survive the misses.
- Hit Ratio depends on how much of the working set fits in the Memory.

## Failure Modes

### Cache Stampede

- An expired hot key can send every waiting request to the database at once.
- See [Cache Stampede](./cache-stampede.md).

### Missing Keys

- cache miss for a key that doesn't exist
- answered with a negative Cache entry or a [Bloom Filter](./bloom-filters.md).

### Cold Cache

- A cold Cache after a restart
- which is why we should never restart every Cache node at once.
- **Cache Warming** is the process of preloading content into the Edge Server's Cache before it is requested by the users.
    - This ensures that the content is available for fast delivery when it is needed.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/caching.md
- https://www.designgurus.io/blog/caching-system-design-interview
- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/cdn.md
- https://www.designgurus.io/blog/content-delivery-network-cdn-system-design-basics
