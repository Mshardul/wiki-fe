# Bloom Filters

> A compact structure that says a key is certainly absent or probably present.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
- [How it works](#how-it-works)
- [Deleting items](#deleting-items)
- [Numbers](#numbers)
    - [The standard formulas](#the-standard-formulas)
    - [False positive rates](#false-positive-rates)
- [Failure Modes](#failure-modes)
    - [The Overfilled Filter](#the-overfilled-filter)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
    - [Cons](#cons)
- [Where it is used](#where-it-is-used)
- [Sources](#sources)

## What is it

- is a probabilistic set membership test.
- "probabilistic" here means that one of its 2 answers is only likely, not certain.
- It can return
    - false positives: it may say "possibly present" for something that is not there
    - never false negatives: if it says "not present", that is certain.
- uses far less memory than storing the actual set.
- The filter never replaces the real store.
- sits in front of the store and answers one question cheaply
    - "is this lookup certainly a waste of time?"

## When to use it

- Most lookups are for keys that do not exist, and each of those lookups costs a disk read or a network call.
- The set is too large to keep in memory exactly.
- A small rate of wasted lookups is acceptable, because every "possibly present" answer is checked against the real store.
- Not when you need an exact answer with no second check, or when items are deleted often.

## How it works

```mermaid
flowchart LR
    A[Add X]
    H1[hash 1]
    H2[hash 2]
    H3[hash N]
    B[bit array:<br/>set those bits to 1]
    Q[Check Y]
    D{Are all N bits 1?}
    N[Definitely not present]
    P[Probably present]


    A --> H1
    A --> H2
    A --> H3
    H1 --> B
    H2 --> B
    H3 --> B
    Q --> D
    D -->|any bit is 0| N
    D -->|all bits are 1| P
```

## Deleting items

- A basic Bloom filter cannot delete an item, because one bit may be shared by many items.
    - Clearing it could create a false negative, which breaks the one guarantee the filter offers.
- Three options exist:
    - **Counting Bloom filter**
        - Each bit becomes a small counter, often 4 bits, so deletes are possible.
        - It uses about four times the memory.
    - **Cuckoo filter**
        - A different structure that supports deletes, with similar or lower memory use at low false positive rates.
        - Delete only items that were really inserted.
    - **Rebuild**
        - In an [LSM tree](./lsm-tree.md) each file is immutable, so its filter never needs deletes.
        - It is rebuilt when files are merged.

## Numbers

> think in Bits per key

- The memory a Bloom filter needs depends only on 
    - how many keys it holds, and
    - the false positive rate you accept.
- It does not depend on how large each key is. 
- A 100-Byte URL and an 8-Byte ID cost the same.

#### The standard formulas

- for a false positive rate $p$, 
- the filter needs about $1.44 \times \log_2{(1 \div p)}$ bits per key,
- and the best number of hash functions is about $0.69x$ the bits per key.

#### False positive rates

| False positive rate | Bits per key | Hash functions |
|---:| --- | --- |
| 10.00% | 04.8 | 03 |
| 1.00% | 09.6 | 07 |
| 0.10% | 14.4 | 10 |
| 0.01% | 19.2 | 13 |

> each extra 4.8 bits per key cuts the false positive rate by a factor of ten.

## Failure Modes

### The Overfilled Filter

- A Bloom filter is sized for an expected number of keys.
- When more keys arrive than planned,
    - the false positive rate rises quickly, and 
    - nothing reports an error

#### Numbers

1. Sized for 10 Million keys at $1\%$ false positives
2. Data grows to 20 Million keys
3. Bits per key falls from $9.6$ to $4.8$
4. False positives rise to about $16\%$
5. About 16x more lookups reach the disk for nothing

#### Filters can't grow

- The filter cannot grow in place
    - because the position of each bit depends on the size of the array.
- 2 standard fixes. 
    - Rebuild the filter from the source keys with a larger array, or 
    - add a second filter for new keys and check both.
- Either way, 
    - plan the expected count with room to grow, and
    - track how many items have been inserted.

## Trade-offs

### Pros

- Tiny memory footprint.
- Very fast inserts and lookups.
- Great as a pre-check before expensive work.

### Cons

- False positives (tunable, never false negatives).
- Cannot delete from a basic Bloom filter.
- Not a replacement for the real data store.

## Where it is used

- **Skip an expensive lookup**: avoid work for keys that do not exist.
- **Cache filtering:** Avoid caching one-hit items.
- Deduplication and "have I seen this before" checks at Scale.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/bloom-filters.md
