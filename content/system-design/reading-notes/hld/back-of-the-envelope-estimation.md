# Back of the Envelope Estimation

> Rough numbers that turn users into requests, storage and bandwidth.

## Table of Contents

- [Reference Numbers](#reference-numbers)
    - [Must-know Latency Numbers](#must-know-latency-numbers)
    - [Power of 2 (for storage)](#power-of-2-for-storage)
    - [Time Conversion](#time-conversion)
- [Estimate Chain](#estimate-chain)
    - [Quick Pointers](#quick-pointers-1)
- [Sources](#sources)
- [TODOs](#todos)

## Reference Numbers

### Must-know Latency Numbers

| Latency                           | Time         | Time (s)      |
| --------------------------------- | ------------ | ------------- |
| L1 Cache Reference                | $1\ ns$      | $1.0*10^{-9}$ |
| Main Memory Reference             | $100\ ns$    | $1.0*10^{-7}$ |
| Read 1MB sequentially from memory | $10\ \mu s$  | $1.0*10^{-5}$ |
| SSD random read                   | $100\ \mu s$ | $1.0*10^{-4}$ |
| Round trip within a data center   | $500\ \mu s$ | $5.0*10^{-4}$ |
| Read 1MB sequentially from SSD    | $1\ ms$      | $1.0*10^{-3}$ |
| Disk seek (spinning)              | $10\ ms$     | $1.0*10^{-2}$ |
| Round trip between continents     | $150\ ms$    | $1.5*10^{-1}$ |

#### Quick Pointers

- **Memory** is `100x` faster than **SSD**.
- **Memory Random read** is `1000X` **SSD Random read**.
- **SSD Seek** is `100x` faster than **HDD Seek**.
- **Same data center** is `300x` faster than **cross-continent**.

### Power of 2 (for storage)

| Power of 2 ($2^i$) | Storage (in Bytes) | ~ Storage (in Decimal) |
| ------------------ | ------------------ | ---------------------- |
| $2^{10}$             | $1\ KB$            | $10^3$                 |
| $2^{20}$             | $1\ MB$            | $10^6$                 |
| $2^{30}$             | $1\ GB$            | $10^9$                 |
| $2^{40}$             | $1\ TB$            | $10^{12}$                |
| $2^{50}$             | $1\ PB$            | $10^{15}$                |

### Time Conversion

- 1 Day = 86,400 Seconds => 100,000 Seconds = $10^5$ Seconds
- 1 Month => $2.5*10^6$ Seconds

## Estimate Chain

```mermaid
flowchart TB
    dau[Daily Active Users]
    rpd[Requests per Day]
    arps[Average Requests per Second]
    spd[Storage per Day]
    prps[Peak Requests per Second]
    b[Bandwidth]
    ts[Total Storage]

    dau -. x Actions per day .-> rpd
    rpd -. /86,400 .-> arps
    rpd -. x Bytes per record .-> spd
    arps -. x 2-3 .-> prps
    arps -. x Response size .-> b
    spd -. x 365 x years x replication factor .-> ts
```

### Quick Pointers

- 100M writes per day
    - ~1000 writes per second
    - @100:1 read-to-write ratio: ~100,000 reads per sec
    - @1KB/record: ~100GB new data per day = ~36TB per year

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/estimation.md

---

## TODOs

- https://github.com/design-gurus/system-design-numbers