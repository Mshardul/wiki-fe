# Database Indexing

## What is it

- It's an auxiliary data structure — a separate, smaller structure stored alongside your table — that maps column values to row locations
- is a separate, sorted (or hashed) structure that maps column values to row locations.
- turns a full table scan into a fast lookup.
- The cost is extra storage and slower writes,
    - because every insert, update, or delete must also maintain the index.
- An index buys reads and charges writes. 

### Example

- if you create an index on the email column of a users table, the database builds a sorted structure containing every email value paired with a pointer to the row holding that email.
- A query like `SELECT * FROM users WHERE email = 'alice@example.com'` searches the small sorted index (fast), finds the pointer, and fetches the one row (also fast).
- Without the index, the database would scan every row in the users table comparing each email to `'alice@example.com'`. 
- At 100 million rows, that's the difference between milliseconds and minutes.

## How Indexes speed up queries

#### Without an index
- finding a row with `WHERE name = 'Alice'` on an N-row table is O(N)
    - inspect every row in the worst case. 
- At 100 million rows, that's 100 million comparisons.

#### With a B-Tree index

- With a B-Tree index on the name column, the same lookup is O(log N)
    - roughly 27 comparisons for 100 million rows.
- That's a 3.7-million-fold reduction in work.

#### Under the hood

- **Index lookup:** The database checks the index (sorted by the target column) instead of scanning the full table.
- **Traverse the tree:** For a B-Tree index, it follows pointers from root to leaf, narrowing down with a handful of comparisons.
- **Retrieve the row:** Once the index finds the matching key, it uses the stored pointer to fetch the full row from the main table.
    - the index stores column values + pointers, not the full rows. 
    - That's why indexes are much smaller than the tables they index.

## When to use it

- A query filters, joins, or sorts on a column, and it runs often.
- The query returns a small fraction of the table.
- Reads matter more than write speed for this table.
- A uniqueness rule must be enforced, such as one account per email. A unique index does this.

> Index a column because a named query needs it, not because the column exists.

## Why a B-tree lookup is fast

#### What is a B-Tree

- A [B-tree](./b-tree.md) is a balanced tree whose nodes are disk pages. 
- Each page holds many sorted keys, each with a pointer to the next level down. 
- Page sizes are documented defaults: 
    - 8 KB in PostgreSQL and 
    - 16 KB in MySQL InnoDB. 
- A page that size holds a few hundred keys, so each level multiplies the reach by a few hundred. 
- That multiplier is the **fan-out**.

#### The Numbers

Work it out with a fan-out of 500:

| Levels | Rows reachable |
| --- | --- |
| 1 | 500 |
| 2 | 250,000 |
| 3 | 125 million |
| 4 | 62.5 billion |

- So a table of one billion rows needs only four levels, and the top levels are small enough to stay in memory. 
- A lookup therefore usually costs one or two disk reads.

#### Example

- Assume one billion rows of 100 bytes each, which is 100 GB.
- At a sequential read speed of about 1 GB per second, scanning it takes around 100 seconds. 
- The index answers the same single-row question in about a millisecond or less.

## Data Structure

- the choice of [data structure](./database-indexes-data-structures.md) determines what queries the index can accelerate. 
    - B-Trees handle range queries. 
    - Hash indexes handle exact matches. 
    - Bitmap indexes handle low-cardinality filters. 
    - R-Trees handle spatial queries. Let's walk through each.

## Common Index types

### B-tree

- **Good for:** Range queries and sorting, equality
- The default for most relational databases

### Hash

- Good for: Exact-match lookups
- Very fast equality, no range queries

### Bitmap

- Good for: Low-cardinality columns (few distinct values)
- Common in analytics

### Inverted

- Good for: Full-text search
- Maps terms to the documents that contain them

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

| Query returns | Index plan | Better plan |
| --- | --- | --- |
| 1,000 rows | A few page reads, then 1,000 row fetches | Index |
| 1 million rows | 1 million random row fetches | Usually index |
| 300 million rows | 300 million random row fetches | Full scan |

- The crossover point depends on the storage and the data layout, so the database's query planner estimates it from statistics. 
- This is why an index on a column like status, with three evenly spread values, is often ignored.
    - since each value matches a third of the table.

## Composite indexes: design from the query

- A **Composite index** covers several columns in a fixed order, such as `(country, created_at)`.
- It is sorted by the first column, then by the second within each value of the first. 
- A query can use it only from the left: 
    - country alone works, 
    - country plus date works, 
    - but date alone cannot use it efficiently.
- The rule for column order:
    - Columns compared with equality come first, because each one narrows the search to a single sorted block.
    - Then the one column used for a range or a sort, which reads that block in order.
    - Then, optionally, extra columns so that the index covers the query.
- A **Covering index** contains every column a query needs,
    - so the database answers from the index alone and never reads the table.

## Composite indexes and the leftmost-prefix rule

- A **Composite index** indexes multiple columns together as a sorted tuple. 
- Example: `CREATE INDEX idx_orders_on_user_date ON orders (user_id, created_at)`. 
    - The index is sorted by `user_id` first, then by `created_at` within each `user_id`.
- **The critical property**: a composite index can only accelerate queries that filter on a leftmost prefix of the indexed columns.
- Given the index on `(user_id, created_at)`:
    - `WHERE user_id = 42` -> uses the index (matches first column)
    - `WHERE user_id = 42 AND created_at > '2026-01-01'` -> uses the index (matches both, in order)
    - `WHERE created_at > '2026-01-01'` -> does NOT use the index (skips the first column)
    - `WHERE user_id = 42 AND status = 'shipped'` -> partially uses the index (first column matches, status isn't in it)
- This is called the leftmost-prefix rule. 
    - The order of columns in the index definition matters enormously. 
    - If you'll query `user_id` alone AND `(user_id, created_at)` together, put `user_id` first. 
    - If you'll query `created_at` alone, create a separate index on `created_at`.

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

## When to add an index

- Indexes are not free. Every index you add:
    - Consumes disk space
        - roughly the size of the indexed column plus pointers
    - Slows down writes
        - Every INSERT, UPDATE, and DELETE must update every relevant index on the table.
    - Consumes memory
        - Hot portions of indexes live in RAM for fast access, competing with other memory needs.
    - Complicates the query planner's job.
        - Too many indexes can actually degrade performance as the planner wastes time considering more options.

#### Add an index when:

- The column is frequently used in `WHERE` clauses
- The column is used for `JOIN`s
- The column is used for `ORDER BY` or `GROUP BY`
- The query's current performance is unacceptable AND the `EXPLAIN` plan shows a sequential scan
- Measured read load significantly exceeds write load

#### Don't add an index when

- The table is small (under `~1,000` rows)
    - the planner will often pick a sequential scan anyway
- The table has very high write churn and queries are rare
- The column already has an index that covers the query pattern
- You're adding it "just in case" without a measured need

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/database-indexing.md
- https://www.designgurus.io/blog/database-indexing [WIP]