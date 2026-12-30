# B-Tree

> A balanced tree of disk pages that keeps keys sorted, so a lookup needs only a few reads.

## Table of Contents

- [What is it](#what-is-it)
- [How it works](#how-it-works)
- [Numbers](#numbers)
    - [Rows reachable](#rows-reachable)
    - [Example](#example)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
    - [Cons](#cons)
- [Sources](#sources)

## What is it

- A B-tree is a balanced tree whose nodes are disk pages.
- A B-Tree is a self-balancing, multi-way tree.
    - technically, most production databases use a B+ Tree variant
- are the default in virtually every relational database — PostgreSQL, MySQL, SQL Server, Oracle.
- When users type `CREATE INDEX` without specifying a type, they get a B-Tree.
- When a database's query planner picks an index without user specifying one, it's almost always a B-Tree.

## How it works

- Each page holds many sorted keys, each with a pointer to the next level down.
- Page sizes are documented defaults:
    - 8 KB in PostgreSQL and
    - 16 KB in MySQL InnoDB.
- A page that size holds a few hundred keys, so each level multiplies the reach by a few hundred.
- That multiplier is the **fan-out**.
- The tree stays balanced — meaning all leaf nodes sit at the same depth — which guarantees predictable O(log N) lookup time.

## Numbers

### Rows reachable

Work it out with a fan-out of 500:

| Levels | Rows reachable |
| -------- | ---------------- |
| 1      | 500            |
| 2      | 250,000        |
| 3      | 125 million    |
| 4      | 62.5 billion   |

- So a table of one billion rows needs only four levels, and the top levels are small enough to stay in memory.
- With those top levels cached in memory, a lookup therefore usually costs one or two disk reads.

### Example

- Assume one billion rows of 100 bytes each, which is 100 GB.
- At a sequential read speed of about 1 GB per second, scanning it takes around 100 seconds.
- The index answers the same single-row question in about a millisecond or less.

## Trade-offs

### Pros

- the tree stays wide and shallow.
    - A node can hold hundreds of keys, so even a table with 100 million rows might have a B-Tree only 3–4 levels deep.
    - Each level corresponds to one disk read.
    - With no level cached, finding any row takes ~4 disk reads, one per level.
- Versatile: Handles
    - exact-match queries (`WHERE id = 42`),
    - range queries (`WHERE created_at BETWEEN '2026-01-01' AND '2026-02-01'`),
    - prefix matches (`WHERE name LIKE 'Al%'`), and
    - `ORDER BY` clauses.
- Efficient at scale.
    - O(log N) lookup remains fast even for billion-row tables.
- High-cardinality friendly.
    - Works equally well on columns with many distinct values (like user IDs or timestamps).
- Self-balancing.
    - Inserts and deletes don't degrade performance

### Cons

- Write amplification.
    - Every insert, update, or delete has to update the index.
    - If a table has 10 indexes, every row modification does 10 extra writes.
- Storage overhead.
    - An index on a column costs roughly as much disk space as the column itself, plus pointers.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/database-indexing.md
- https://www.designgurus.io/blog/database-indexing
