# Cache Stampede

> Many requests miss the cache at the same moment and hit the database together.

## Table of Contents

- [What is it](#what-is-it)
- [Standard fixes](#standard-fixes)
- [Sources](#sources)

## What is it

- When a hot key expires, every request that wanted it, misses at the same moment.
    - and all of them hit the Database together.

## Standard fixes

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

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/caching.md
- https://www.designgurus.io/blog/caching-system-design-interview
