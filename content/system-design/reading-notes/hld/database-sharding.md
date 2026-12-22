# Database Sharding

## Why do we need it

### The Problem with single Database

- A Traditional Database lives on a single physical server.
- When the dataset grows, the standard approach is Vertical Scaling.
- Vertical Scaling is highly convenient to implement but has a permanent hard ceiling.

### The Shift to Horizontal Scaling

- Instead of building one massive machine, connect many machines together.
- Database Sharding is the ultimate realization of Horizontal Scaling for persistent data storage.

## What is it

- Database Sharding is a method of splitting a massive dataset into multiple smaller segments (Shards).
- These individual Shards are distributed across completely different independent Database servers.
- Each server operates its own hardware and manages only its specific assigned portion of the data.

## How it works

- When the app needs to read a specific data row, it must know exactly which physical server holds that exact row.
- The system requires a highly deterministic set of rules to route data accurately.
- To establish these routing rules, the architecture introduces an intermediate software component.
- This dedicated component sits directly between the app code and the DB cluster, commonly known as **The Routing Layer**.
- When an incoming query arrives, the routing layer intercepts it immediately.
- The routing software then runs a specific mathematical calculation to determine the correct hardware destination.
- Once the software calculates the exact server address, it forwards the query directly to that specific machine.

## Shard Key

- A **Shard Key** is a designated column within the Database table chosen to dictate data placement.
    - A unique numerical identifier assigned to each user often serves as the perfect key.
- Every time the app inserts/retrieves a data row, it must provide the exact key.
- The chosen key must possess high cardinality, meaning it contains Millions of entirely unique values.

## Hidden Complexities

### Complex Database Joins

- Joining data across different Database tables becomes incredibly difficult.
- The router must fetch data from both servers and combine it manually.
- This manual combination requires massive processing power and causes slow app response times.

### Distributed Transactions

- A Transaction strictly ensures that multiple Database operations succeed together or fail together as a single unit.
    - guarantees perfect data consistency.
- Coordinating a transaction across multiple physical servers requires complex distributed protocols.
- The routing layer must ask all involved servers to carefully prepare for the data write, and must wait for confirmation messages from every single server.
- These distributed protocols slow down Database write operations significantly due to network latency.

### System Data Hotspots

- A **Data Hotspot** occurs when one single Shard receives drastically more traffic than the others.
- Hotspots almost always happen with poor shard key choices.
- Fixing a Hotspot requires aggressive data migration and constant system monitoring.
    - carefully analyze data access patterns to prevent these isolated hardware failures.

### The Rebalancing Process

- A perfectly Distributed Database eventually becomes unbalanced over time.
- **Rebalancing** is the technical process of moving Millions of data records from a full server to an empty server.
- Moving massive amounts of data consumes critical network bandwidth and server processing power.

## Logical v/s Physical Sharding

- Modern Distributed Databases rarely map one data partition directly to one physical server.
- Instead, they utilize **Logical Shards**.
- A **Logical Shard** is a designated virtual chunk of data.
- A **Physical Shard** is the actual Hardware Server.
- eg. Dividing the entire app dataset into 1000 logical shards, that might only possess 4 physical servers at the beginning, placing 250 logical shards onto each physical server.
- This separation layer makes adding new hardware significantly easier.
- To add a new shard, simply select a few logical shards from the existing servers and migrate them to the new server.

---

## Sources

- https://www.designgurus.io/blog/database-sharding-guide-2026