# Cache Eviction

> How a full cache decides which items to remove.

## Table of Contents

- [What is it](#what-is-it)
- [Eviction Policies](#eviction-policies)
    - [Least Recently Used (LRU)](#least-recently-used-lru)
    - [Least Frequently Used (LFU)](#least-frequently-used-lfu)
    - [First-In First-Out (FIFO)](#first-in-first-out-fifo)
    - [Random Replacement](#random-replacement)
    - [TTL-based Expiry](#ttl-based-expiry)
- [Sources](#sources)

## What is it

- When the Cache is full, something must go

## Eviction Policies

### Least Recently Used (LRU)

- removes the least recently used item from the Cache

### Least Frequently Used (LFU)

- removes the least frequently used item from the Cache

### First-In First-Out (FIFO)

- removes the oldest item from the Cache

### Random Replacement

- removes a random item from the Cache

### TTL-based Expiry

- items are removed when their time to live ends: see [TTL Expiration](./cache-invalidation.md#time-to-live-ttl-expiration).

---

## Sources

- https://www.designgurus.io/blog/caching-system-design-interview
- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/caching.md
