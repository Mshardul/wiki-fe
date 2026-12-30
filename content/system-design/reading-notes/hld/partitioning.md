# Partitioning

> Divide a large dataset into smaller pieces, by rows or by columns.

## Table of Contents

- [What is it](#what-is-it)
- [Types of Partitioning](#types-of-partitioning)
    - [Horizontal Partitioning](#horizontal-partitioning)
    - [Vertical Partitioning](#vertical-partitioning)
- [Sources](#sources)

## What is it

- Partitioning divides a large dataset into smaller pieces.
- is the act of splitting data into parts and each part on a different machine
- Each part is called a Partition or a Shard

## Types of Partitioning

- 2 ways to cut a table
    - [Horizontal Partitioning](#horizontal-partitioning)
    - [Vertical Partitioning](#vertical-partitioning)

### Horizontal Partitioning

- splits the rows
- every part has the same columns and a different set of rows.
- This is called [Sharding](./sharding.md)
- right when a table has too many rows for one machine.

### Vertical Partitioning

- splits the columns.
- one wide table is split into 2 (or more) narrower tables, each holding some of the columns for the same entity.
- helps when a table is wide and most queries need only few columns.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/sharding-partitioning.md
