# Checksums

> A small fingerprint computed from data, checked after transfer or storage to detect corruption.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
- [How it works](#how-it-works)
    - [The crucial pairing](#the-crucial-pairing)
- [Choosing the checksum](#choosing-the-checksum)
    - [Error-detecting code](#error-detecting-code)
    - [Cryptographic hash](#cryptographic-hash)
    - [Broken cryptographic hash](#broken-cryptographic-hash)
- [Scrubbing](#scrubbing)
- [Numbers](#numbers)
- [Failure Modes](#failure-modes)
    - [Checksumming data that is already corrupt](#checksumming-data-that-is-already-corrupt)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
    - [Cons](#cons)
- [Where it is used](#where-it-is-used)
    - [Example: A Merkle Tree](#example-a-merkle-tree)
- [Sources](#sources)

## What is it

- Disks silently flip bits, networks drop and mangle packets, and memory fails.
- A **checksum** is a compact value (CRC32, MD5, SHA-256) computed from a block of data.
- Recompute it later: if it does not match, the data changed.
- It converts silent corruption, the worst kind of failure, into a detectable and therefore fixable one.
- The value of a checksum is not detection on its own.
- It is that detection turns a silent failure into a repairable one:

```mermaid
flowchart TB
    W["Writer"]
    D1[("Replica A")]
    D2[("Replica B")]
    R["Reader"]
    CK{"does it match?"}
    OK["serve the data"]
    BAD["silent corruption,<br/>now visible"]

    W -->|"store data plus<br/>its checksum"| D1
    W --> D2
    R -->|"read"| D1
    D1 -->|"recompute the checksum"| CK
    CK -->|yes| OK
    CK -->|no| BAD
    BAD -->|"fetch a known-good copy"| D2
    D2 -->|"re-replicate over<br/>the bad block"| D1
```

## When to use it

- Any system that stores data for a long time
    - eg. file stores, object stores, backups.
- Any transfer where the data passes through several systems
    - eg. uploads and data pipelines.
- Replicas that must be compared, to find which parts differ.
- Content that should be stored once even when uploaded many times.

## How it works

- The writer computes the checksum and stores or sends it with the data.
- The reader recomputes it from the data it received.
- If the two values match, the reader uses the data.
- If not, it discards the data and fetches it again.
    - from another replica or by asking the sender to resend.

### The crucial pairing

- The crucial pairing: detection plus redundancy equals repair.
- A checksum alone tells you the data is bad; a replica or an erasure-coded copy lets you fix it.
- Distributed file systems such as GFS and HDFS checksum every block on write and verify on every read.
- They also run background scrubbing, which re-reads and re-verifies data nobody has read recently, so corruption is found while healthy copies still exist.

## Choosing the checksum

> match it to the threat

- Checksums come in two families, and they defend against different things.

### Error-detecting code

- eg. CRC32, CRC32C
- size: 4 bytes
- protects against: Random bit flips and short bursts

### Cryptographic hash

- eg. SHA-256
- size: 32 bytes
- protects against: Deliberate tampering, as well as random errors

### Broken cryptographic hash

- eg. MD5, SHA-1
- size: 16 and 20 bytes
- protects against: Random errors only; collisions can be forced

## Scrubbing

- Verification on read protects only data that is read.
- Cold data can sit unread for months while copies go bad one by one.
- Scrubbing finds this early, and the numbers show why it runs all the time.

## Numbers

- Assume a 10 TB disk scrubbed at 50 MB per second in the background.
- One full pass takes $10 TB / 50 MBps = 200,000 s \equiv 2.3 days$
- So each block is checked every few days, not every few months.

## Failure Modes

### Checksumming data that is already corrupt

#### What generally happens

- Client sends a correct file
- Network hop, TCP check passes
- Bit flips in the server's memory
- Server computes a checksum on bad bytes
- Bad data stored with a matching checksum
- Every later check passes

#### What went wrong

- Each hop checked its own piece, and the corruption happened between two of them.
- The stored checksum now protects the corrupt data perfectly.

#### The fix: end-to-end checksum

- the original writer computes it before the data leaves, and it travels with the data to the final reader
- Object stores such as S3 support this by accepting a checksum with an upload and rejecting the upload if the received bytes do not match.

## Trade-offs

### Pros

- Turns silent corruption into detected errors
- Cheap: a few bytes per block
- Enables dedup and content addressing

### Cons

- CPU cost on every read and write path
- Detects but cannot repair without redundancy
- Weak checksums (CRC) can collide; pick strength for the threat

## Where it is used

- **Storage:** per-block checksums in HDFS, GFS, ZFS; verify on read, repair from a healthy replica.
- **Network transfer:** verifying file uploads and downloads end to end (TCP's checksum is weak; applications add their own).
- **Content addressing:** when the checksum of the content is also its identifier (Git objects, Docker image layers), the same hash gives both integrity checking and deduplication.
- **Replica comparison:** Merkle trees (trees of checksums) let two replicas find which ranges differ without shipping the data, used in Cassandra and Dynamo anti-entropy.

### Example: A Merkle Tree

- A **Merkle tree** stores a hash for each data range, then a hash of each pair of hashes, up to one root.
- Two replicas compare roots first.
- If the roots match, they are in sync.
- If not, they compare children and go down only into the halves that differ.
- With about one million ranges, the tree is about 20 levels deep.
- One differing range is found by comparing a few hashes per level instead of shipping all the data.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/checksums.md
