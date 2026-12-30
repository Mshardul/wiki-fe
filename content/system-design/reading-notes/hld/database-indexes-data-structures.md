# Database Indexes Data Structures

> The structures an index can be built on, and which queries each one speeds up.

## Table of Contents

- [B-Tree Indexes](#b-tree-indexes)
- [Hash Indexes](#hash-indexes)
    - [How it works](#how-it-works)
    - [Trade-offs](#trade-offs)
    - [When to use it](#when-to-use-it)
- [Bitmap Indexes](#bitmap-indexes)
    - [How it works](#how-it-works-1)
    - [Trade-offs](#trade-offs-1)
    - [When to use it](#when-to-use-it-1)
- [R-Tree Indexes](#r-tree-indexes)
    - [How it works](#how-it-works-2)
    - [Trade-offs](#trade-offs-2)
    - [When to use it](#when-to-use-it-2)
- [Other index types](#other-index-types)
    - [Inverted](#inverted)
    - [GIN (Generalized Inverted Index)](#gin-generalized-inverted-index)
    - [GiST (Generalized Search Tree)](#gist-generalized-search-tree)
    - [Covering indexes](#covering-indexes)
    - [Partial indexes](#partial-indexes)
    - [Unique indexes](#unique-indexes)
- [Sources](#sources)

## B-Tree Indexes

- The default in relational databases: a balanced tree that handles equality, ranges, prefixes and sorting.
- See [B-Tree](./b-tree.md).

## Hash Indexes

- uses a **Hash Table** data structure. 
- You give it a key, it hashes the key, and it jumps directly to the bucket holding that key's pointer. 
- Average lookup time is O(1) — constant, regardless of table size.

### How it works

- When the index is built, each indexed value is passed through a hash function that produces a bucket location. 
- Pointers are stored at those buckets. 
- To look up a value, the database hashes the query value and goes directly to the matching bucket. 
- O(1) is as fast as lookup gets.
- only support exact equality lookups.

### Trade-offs

#### Pros

- O(1) exact-match lookups. 
    - Faster than B-Tree for equality queries, particularly at high cardinality.
- Minimal storage per entry. 
    - No sort order to maintain.
- Low overhead. 
    - Simpler to update than a tree.

#### Cons

- No range queries. 
    - `WHERE id > 1000` can't use a hash index.
    - The hash scrambles the natural ordering.
- No sorting. 
    - `ORDER BY` on a hash-indexed column requires a separate sort step.
- No prefix matches. 
    - `WHERE name LIKE 'Al%'` is a full scan with only a hash index.
- Collisions.
    - Even with a good hash function, two distinct keys can produce the same bucket
    - requiring a collision resolution mechanism (which adds overhead).
- No partial keys. 
    - You must provide the full exact value.

### When to use it

- When certain the only query pattern is `WHERE column = :value`
    - exact equality lookups with no range, no sort, no prefix.
- In practice, this is less common than you'd expect.
- Classic cases:
    - **In-memory key-value stores** like Redis, which are fundamentally built around hash indexing.
    - **PostgreSQL hash indexes** for equality-only lookup columns
    - **MySQL MEMORY tables** where hash is the default.
    - Some NoSQL databases for **partition key lookups**.

## Bitmap Indexes

- are the specialty tool of the indexing world.
- foundational in data warehouses and analytical systems. 

### How it works

- uses bit arrays. 

#### Example

- Suppose a users table has a status column with three possible values: `Active`, `Inactive`, `Banned`.
- A bitmap index on status creates three bit arrays, one per distinct value:
```
Active:   | 1 | 0 | 1 | 1 | 0 | 0 | 1 | 0 | 1 | ... |
          |---+---+---+---+---+---+---+---+---+-----|
Inactive: | 0 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | ... |
          |---+---+---+---+---+---+---+---+---+-----|
Banned:   | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 1 | 0 | ... |       
```
- Each bit position corresponds to a row in the table.
- A `1` in the `Active` bitmap at position `3` means row 3's status is `Active`.
- The magic comes from combining bitmaps with fast bitwise operations.
    - A query like `WHERE status = 'Active' AND region = 'North' AND gender = 'Female'` becomes:
    - `result = Active_bitmap AND North_bitmap AND Female_bitmap`
    - On modern CPUs, bitwise operations on large bitmaps are extraordinarily fast
        - often processed 64 or 256 bits at a time via SIMD instructions.

### Trade-offs

#### Pros

- Extremely fast for multi-column filters on low-cardinality data.
    - killer use case — queries like "active premium users in the EU region" that combine several filters each on columns with few distinct values.
- Space-efficient for low-cardinality columns. 
    - A boolean column's bitmap compresses dramatically with run-length encoding.
- Easy to combine. 
    - Bitmaps are trivially combined with AND, OR, NOT operations.

#### Cons

- Terrible for high-cardinality columns. 
    - If a column has a million distinct values, you'd need a million bit arrays — impractical and memory-hungry.
- Write-hostile. Updating a single row means flipping bits across potentially many bitmaps. In high-concurrency write workloads, this causes severe lock contention.
- Limited database support.
    - Oracle and Greenplum support bitmap indexes well.
    - MySQL and SQL Server don't have native bitmap indexes 

### When to use it

- Data warehouses and analytical databases with:
    - Low-cardinality columns (`gender`, `country`, `status`, `product_category`, `year`)
    - Read-heavy workloads with infrequent bulk updates
    - Complex multi-column filtering (the "slice and dice" analytics pattern)

## R-Tree Indexes

- **R-Trees** are built for a problem B-Trees can't handle: multi-dimensional data. 
- Think geographic coordinates, bounding boxes, 3D points — anything where "closeness" requires considering multiple dimensions simultaneously.

### How it works

- An **R-Tree** groups nearby objects into bounding rectangles (or bounding boxes in higher dimensions).
- These rectangles are organized hierarchically — each parent node's rectangle fully contains its children's rectangles.
- To answer a spatial query like "find all objects within this area," the database descends the tree, pruning entire branches whose bounding rectangles don't overlap the query area.
- This avoids scanning every point.

### Trade-offs

#### Pros

- Efficient spatial queries. 
    - eg. "Find all coffee shops within 5 miles of this point"
    - eg. "find all routes passing through this region"
    - eg. "find all buildings overlapping this zoning area"
- Handles 2D, 3D, and higher.
    - R-Trees naturally extend to more dimensions.
- Native in GIS databases. 
    - PostGIS (PostgreSQL), MySQL with spatial extensions, MongoDB's geospatial indexes, and specialized systems like Elasticsearch's geo queries all use R-Tree-like structures.

#### Cons

- Specialized.
    - R-Trees add no value for non-spatial queries — they just add overhead.
- More complex balancing. 
    - Because they index areas rather than points, R-Trees need more elaborate algorithms for inserts, deletes, and balancing.
- Not universally supported. 
    - You need to use a database with spatial extensions enabled.

### When to use it

- Any time the data has a spatial component and the queries involve spatial relationships.
- Classic uses:
    - Location-based services: ride-sharing ("find nearest drivers"), mapping ("restaurants near me"), delivery apps
    - Gaming: collision detection, proximity queries
    - IoT and sensor networks: geo-fenced alerts
    - Real estate and urban planning: "properties within this neighborhood"

## Other index types

### Inverted

- Good for: Full-text search
- Maps terms to the documents that contain them

### GIN (Generalized Inverted Index)

- Designed for composite values like arrays, JSON documents, and full-text search.
- When a single row contains many indexable elements (e.g., an array of tags, or words in a document), GIN indexes each element separately.
- PostgreSQL uses GIN for full-text search and JSONB indexing.

### GiST (Generalized Search Tree)

- A framework for building custom tree-based indexes.
- R-Tree is actually implemented via GiST in PostgreSQL.
- Also used for full-text search, geometric data, and network address (inet) indexing.

### Covering indexes

- An index that holds every column a query needs, so the table is never read.
- See [Covering indexes](./composite-indexes.md#covering-indexes-also-called-index-only-scans).

### Partial indexes

- An index that only indexes rows matching a `WHERE` clause.
- Example: 
    - `CREATE INDEX idx_active_users ON users (email) WHERE status = 'active'`. 
    - The index is smaller, faster, and targets a specific query pattern.

### Unique indexes

- An index that enforces uniqueness on the indexed column.
- Every primary key has one. 
- Essentially a `B-Tree` with a uniqueness constraint attached.

---

## Sources

- https://www.designgurus.io/blog/database-indexing