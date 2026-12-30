# Latency

> How long a single request takes, and where that time goes.

## Table of Contents

- [Round Trips, not Bandwidth](#round-trips-not-bandwidth)
- [Human Threshold](#human-threshold)
- [12 Golden Rules for Low Latency](#12-golden-rules-for-low-latency)

## Round Trips, not Bandwidth

- most request latency is round trips.
- A TCP handshake costs 1 RT before any data moves. TLS adds 1-2 more.
    - Reuse connection, do not pay this per request.
- A 200ms latency budget fits 1 cross-continent round trip, or about 400 RTs inside a data center.
- Batch small requests and parallelize independent ones.
    - 10 sequential in-datacenter calls cost 5 ms of pure network

## Human Threshold

- **~100ms:** feels instant
- **~1s:** attention breaks and interaction feels slow.
- p99 matters more than average.
- Slowest experience is what users remember
- Eg. A feed read hits memory in $\mu s$, but assembling it from 3 services in another region costs 150ms before any work happens.
- so, feed is precomputed and cached regionally.

## 12 Golden Rules for Low Latency

1. use Database Indexes to reduce Access Time
    - without proper indexing, Databases perform full table scans that scale linearly with data.
    - Add a B-Tree index on frequently queried columns.
    - It can reduce query time from `s` to `ms` for tables with Millions of rows.

2. Compress the Payload to reduce Data Transfer time.
    - Compressing data before transmission reduces both transfer time and Bandwidth costs.

3. Use CDN to keep data closer to users.
    - CDNs cache static assets at edge locations worldwide.
    - It dramatically reduces round-trip time for geographically distributed users.

4. Group Requests to reduce network overhead.
    - Multiple small requests create overhead from TCP handshakes, headers, and roundtrips.

5. Use HTTP/2 for Parallel Multiplexing.
    - HTTP/2 allows multiple requests over a single TCP connection, eliminating the overhead of establishing multiple connections.

6. Reduce External Dependencies
    - Each external service call adds Latency and potential failure points.
    - Minimize dependencies or consolidate them.

7. Use [cache](./caching.md) to serve popular Data.
    - Caching eliminates repeated expensive operations by storing frequently accessed data in fast memory.

8. Add [Load Balancer](./load-balancing.md) to distribute Traffic.
    - Load Balancers distribute requests across multiple servers, preventing any single server from becoming a Bottleneck.

9. [Scale Vertically](./vertical-scalability.md) with more memory and Storage.
    - Increasing Server resources reduces resource contention and allows more data to be processed in memory.

10. Use Connection Pooling
    - Creating new Database connection is expensive.
    - Connection Pools reuse existing connections, eliminating this overhead.

11. Use efficient Data Serialization Formats
    - JSON is human-readable, but inefficient.
    - Binary formats like Protocol Buffers reduce serialization time and payload size.

12. Use [Message Queue](./message-queue.md) for Background processing
    - offload computationally intensive tasks to background workers.
    - This keeps the main request-response cycle fast.
