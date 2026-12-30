# Database Indexing

> A separate structure that finds rows without scanning the table, at the price of slower writes.

## Table of Contents

- [What is it](#what-is-it)
    - [Example](#example)
- [When to use it](#when-to-use-it)
    - [The cost of an index](#the-cost-of-an-index)
    - [Add an index when](#add-an-index-when)
    - [Don't add an index when](#dont-add-an-index-when)
- [How it works](#how-it-works)
    - [Without an index](#without-an-index)
    - [With a B-Tree index](#with-a-b-tree-index)
    - [Under the hood](#under-the-hood)
- [Why a B-tree lookup is fast](#why-a-b-tree-lookup-is-fast)
- [Common Index types](#common-index-types)
- [Clustered vs non-clustered indexes](#clustered-vs-non-clustered-indexes)
    - [Clustered index](#clustered-index)
    - [Non-clustered index](#non-clustered-index)
    - [In practice](#in-practice)
    - [When this matters](#when-this-matters)
- [Selectivity](#selectivity)
- [Composite indexes](#composite-indexes)
- [Failure Modes](#failure-modes)
    - [The index the Query cannot use](#the-index-the-query-cannot-use)
- [Sources](#sources)

## What is it

- It's an auxiliary data structure — a separate, smaller structure stored alongside your table — that maps column values to row locations
- turns a full table scan into a fast lookup.
- The cost is extra storage and slower writes,
    - because every insert, update, or delete must also maintain the index.
- An index buys reads and charges writes.

### Example

- if you create an index on the email column of a users table, the database builds a sorted structure containing every email value paired with a pointer to the row holding that email.
- A query like `SELECT * FROM users WHERE email = 'alice@example.com'` searches the small sorted index (fast), finds the pointer, and fetches the one row (also fast).
- Without the index, the database would scan every row in the users table comparing each email to `'alice@example.com'`.
- At 100 million rows, that's the difference between milliseconds and minutes.

## When to use it

- A query filters, joins, or sorts on a column, and it runs often.
- The query returns a small fraction of the table.
- Reads matter more than write speed for this table.
- A uniqueness rule must be enforced, such as one account per email. A unique index does this.

> Index a column because a named query needs it, not because the column exists.

### The cost of an index

- Indexes are not free. Every index you add:
    - Consumes disk space
        - roughly the size of the indexed column plus pointers
    - Slows down writes
        - Every INSERT, UPDATE, and DELETE must update every relevant index on the table.
    - Consumes memory
        - Hot portions of indexes live in RAM for fast access, competing with other memory needs.
    - Complicates the query planner's job.
        - Too many indexes can actually degrade performance as the planner wastes time considering more options.

### Add an index when

- The column is frequently used in `WHERE` clauses
- The column is used for `JOIN`s
- The column is used for `ORDER BY` or `GROUP BY`
- The query's current performance is unacceptable AND the `EXPLAIN` plan shows a sequential scan
- Measured read load significantly exceeds write load

### Don't add an index when

- The table is small (under `~1,000` rows)
    - the planner will often pick a sequential scan anyway
- The table has very high write churn and queries are rare
- The column already has an index that covers the query pattern
- You're adding it "just in case" without a measured need

## How it works

### Without an index

- finding a row with `WHERE name = 'Alice'` on an N-row table is O(N)
    - inspect every row in the worst case.
- At 100 million rows, that's 100 million comparisons.

### With a B-Tree index

- With a B-Tree index on the name column, the same lookup is O(log N)
    - roughly 27 comparisons for 100 million rows.
- That's a 3.7-million-fold reduction in work.

### Under the hood

- **Index lookup:** The database checks the index (sorted by the target column) instead of scanning the full table.
- **Traverse the tree:** For a B-Tree index, it follows pointers from root to leaf, narrowing down with a handful of comparisons.
- **Retrieve the row:** Once the index finds the matching key, it uses the stored pointer to fetch the full row from the main table.
    - the index stores column values + pointers, not the full rows.
    - That's why indexes are much smaller than the tables they index.

## Why a B-tree lookup is fast

- Each page holds hundreds of keys, so a few levels reach billions of rows.
- See [B-Tree](./b-tree.md).

## Common Index types

- the choice of [data structure](./database-indexes-data-structures.md) determines what queries the index can accelerate.
    - B-Trees handle range queries.
    - Hash indexes handle exact matches.
    - Bitmap indexes handle low-cardinality filters.
    - R-Trees handle spatial queries.
    - Inverted indexes handle full-text search.

## Clustered vs non-clustered indexes

### Clustered index

- Determines the physical order of rows on disk.
- There can be only one clustered index per table, because the table can only be sorted one way physically.
- In most SQL databases, the primary key is the clustered index by default.
- Rows are stored in key order, so range queries on the clustered key are extremely fast (adjacent rows live on adjacent disk pages).

### Non-clustered index

- A separate structure that points to rows.
- Doesn't affect the physical order of the table.
- You can have many non-clustered indexes per table.
- When you query via a non-clustered index, the database finds the pointer in the index, then fetches the row from the table (one extra hop).

### In practice

- **MySQL's InnoDB engine** uses the primary key as a clustered index by default.
- **PostgreSQL's storage model** — tables aren't physically sorted by any index
    - though you can `CLUSTER` a table on an index to force sort order.
- **SQL Server** supports both clustered and non-clustered indexes explicitly.

### When this matters

- If you have a range-query-heavy workload (e.g., "fetch orders between these dates"), making that column the clustered index dramatically improves performance
    - because range reads become sequential disk reads.

## Selectivity

> an index helps only when it filters

#### What is it

- **Selectivity** is the fraction of rows a query returns.
- An index is fast because it lets the database read a small fraction of the table.
- When the query returns a large fraction, the index stops helping.
- The reason is the kind of read: a scan reads pages in order, which disks do well.
- An index lookup jumps to each matching row separately, which is a random read.

#### Example

- Assume a table of one billion rows:

| Query returns    | Index plan                               | Better plan   |
| ------------------ | ------------------------------------------ | --------------- |
| 1,000 rows       | A few page reads, then 1,000 row fetches | Index         |
| 1 million rows   | 1 million random row fetches             | Usually index |
| 300 million rows | 300 million random row fetches           | Full scan     |

- The crossover point depends on the storage and the data layout, so the database's query planner estimates it from statistics.
- This is why an index on a column like status, with three evenly spread values, is often ignored.
    - since each value matches a third of the table.

## Composite indexes

- A composite index covers several columns, and a query can use it only from the leftmost one.
- See [Composite Indexes](./composite-indexes.md).

## Failure Modes

### The index the Query cannot use

- An index can exist and still be ignored, so a query that looks indexed scans the whole table

```mermaid
flowchart TB
    Q["Query on an<br/>indexed column"] --> F{"Is the column<br/>wrapped in a function?"}
    F -->|"yes, LOWER of email"| S["Full scan"]
    F -->|no| L{"LIKE with a<br/>leading wildcard?"}
    L -->|yes| S
    L -->|no| P{"Leftmost column of<br/>the composite used?"}
    P -->|no| S
    P -->|yes| SEL{"Returns a small<br/>fraction of rows?"}
    SEL -->|no| S
    SEL -->|yes| U["Index used"]
```

- A function on the column hides the sorted values from the planner, so the fix is an index on the expression itself.
- A leading wildcard, such as `LIKE '%smith'`, has no starting point in the sort order.
- It needs an index built for substring search, such as PostgreSQL's trigram index, which indexes every three-letter fragment of the text.
- These failures are easy to miss in development, where tables are small and every plan is fast.
- Read the query plan, for example with `EXPLAIN`, before you trust an index.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/database-indexing.md
- https://www.designgurus.io/blog/database-indexing
