# Composite Indexes

> One index over several columns, usable from the leftmost column onwards.

## Table of Contents

- [What is it](#what-is-it)
- [The leftmost-prefix rule](#the-leftmost-prefix-rule)
- [Column order](#column-order)
- [Covering indexes (also called "index-only scans")](#covering-indexes-also-called-index-only-scans)
- [Sources](#sources)

## What is it

- A **Composite index** covers several columns in a fixed order, such as `(country, created_at)`.
- It is sorted by the first column, then by the second within each value of the first.

## The leftmost-prefix rule

- **The critical property**: a composite index can only accelerate queries that filter on a leftmost prefix of the indexed columns.
- A query can use it only from the left:
    - country alone works,
    - country plus date works,
    - but date alone cannot use it efficiently.
- Example: `CREATE INDEX idx_orders_on_user_date ON orders (user_id, created_at)`.
    - The index is sorted by `user_id` first, then by `created_at` within each `user_id`.
- Given the index on `(user_id, created_at)`:
    - `WHERE user_id = 42` -> uses the index (matches first column)
    - `WHERE user_id = 42 AND created_at > '2026-01-01'` -> uses the index (matches both, in order)
    - `WHERE created_at > '2026-01-01'` -> does NOT use the index (skips the first column)
    - `WHERE user_id = 42 AND status = 'shipped'` -> partially uses the index (first column matches, status isn't in it)
- This is called the leftmost-prefix rule.

## Column order

- The order of columns in the index definition matters enormously.
- The rule for column order:
    - Columns compared with equality come first, because each one narrows the search to a single sorted block.
    - Then the one column used for a range or a sort, which reads that block in order.
    - Then, optionally, extra columns so that the index covers the query.
- If you'll query `user_id` alone AND `(user_id, created_at)` together, put `user_id` first.
- If you'll query `created_at` alone, create a separate index on `created_at`.

## Covering indexes (also called "index-only scans")

- A **Covering index** contains every column a query needs,
    - so the database answers from the index alone and never reads the table.
- Example:
    - index `(user_id, created_at, status)` and
    - run `SELECT status FROM orders WHERE user_id = 42 ORDER BY created_at`

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/database-indexing.md
- https://www.designgurus.io/blog/database-indexing
