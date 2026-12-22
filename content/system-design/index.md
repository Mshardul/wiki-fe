# System Design Wiki

Interview-ready reference. Two entry points: start from a component and build up, or start from an HLD and drill down.

---

## Components

Foundational building blocks. Each page covers mechanics, trade-offs, failure modes, and production patterns.

| Component                                                                      | Description                                                      |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------- | -------------------------------------------------------------- | --- |
| [Message Queues](./components/message-queues.md)                               | Async messaging, delivery semantics, backpressure, partitioning  |
| [DNS](./components/dns.md)                                                     | Domain resolution, record types, caching, propagation            |
| [Logging](./components/logging.md)                                            | Structured logging, aggregation pipeline, storage/indexing trade-offs |
| [Metrics](./components/metrics.md)                                             | Counters/gauges/histograms, push vs pull, cardinality cost            |
| [Observability](./components/observability.md)                                 | Three pillars, instrumentation strategy, sampling & cost trade-offs, alerting |
| [Distributed Tracing](./components/tracing.md)                                 | Spans, context propagation, sampling strategies, trace-based debugging   |
| [Proxies](./components/proxies.md)                                             | Forward vs reverse proxy, termination vs tunneling, header rewriting |
| [Load Balancer](./components/load-balancer.md)                                 | L4/L7 classification, health checks, session persistence, performance, failure modes |
| [Load Balancer Traffic Distribution Algorithms](./components/load-balancer-algorithms.md) | Round robin, least connections, IP/consistent hashing, algorithm cheat sheet |
| [Load Balancer TLS Handling](./components/load-balancer-tls.md)                | Termination, passthrough, re-encryption, certificate rotation, mTLS at the LB |
| [Load Balancer High Availability](./components/load-balancer-high-availability.md) | Active-active vs active-passive, floating IPs/VRRP, split-brain prevention |
| [CDN](./components/cdn.md)                                                     | Edge caching, cache invalidation, origin offload                 |
| [Caching](./components/caching.md)                                             | In-memory caching, eviction policies, distributed cache patterns |
| [Databases](./components/databases.md)                                         | SQL vs NoSQL, indexing, replication, consistency models          |
| [API Gateway](./components/api-gateway.md)                                     | Routing, auth, rate limiting, request transformation             |
| [Rate Limiter](./components/rate-limiter.md)                                   | Throttling strategies, distributed rate limiting                 |
| [Blob / Object Storage](./components/blob-object-storage.md)                   | Binary storage, chunking, multipart upload, durability           |
| [Distributed File System](./components/distributed-file-system.md)             | Block storage, metadata management, fault tolerance              |
| [Search](./components/search.md)                                               | Inverted index, relevance ranking, distributed search            |
| [Authentication](./components/authentication.md)                               | Hub: AuthN vs AuthZ, stateful vs stateless, which mechanism to use |
| [Session-Based Authentication](./components/session-auth.md)                   | Session mechanics, storage, cookies, scaling, fixation/hijacking |
| [JWT](./components/jwt.md)                                                     | Structure, signing algorithms, JWKS, verification gotchas      |
| [OAuth 2.0 & OIDC](./components/oauth-oidc.md)                                 | Grant types, PKCE, ID token vs access token                    |
| [Multi-Factor Authentication](./components/mfa.md)                             | TOTP, WebAuthn/Passkeys, SMS OTP weaknesses, step-up auth       |
| [Service-to-Service Authentication](./components/service-to-service-auth.md)   | API keys, mTLS, JWT service accounts, SPIFFE/SPIRE             |
| [mTLS](./components/mtls.md)                                                   | Handshake, PKI management, certificate lifecycle, service mesh |
| [Service Discovery](./components/service-discovery.md)                        | Registration, health checking, resolution, registry consistency trade-offs |

---

## Algorithms & Concepts

Core algorithms and distributed systems concepts that appear across multiple HLDs.

| Topic                                                                | Description                                                     |
| -------------------------------------------------------------------- | --------------------------------------------------------------- |
| [Consistency Models](./algorithms/consistency-models.md)             | Linearizability, causal consistency, read-your-writes, eventual consistency spectrum |
| [Consistent Hashing](./algorithms/consistent-hashing.md)             | Ring-based key distribution, virtual nodes, rebalancing         |
| [CAP Theorem](./algorithms/cap-theorem.md)                           | Consistency, availability, partition tolerance trade-offs       |
| [ACID vs BASE](./algorithms/acid-vs-base.md)                         | Transaction guarantees, eventual consistency                    |
| [Replication Strategies](./algorithms/replication-strategies.md)     | Leader-follower, multi-leader, leaderless                       |
| [Sharding Strategies](./algorithms/sharding-strategies.md)           | Range, hash, directory-based sharding                           |
| [Rate Limiting Algorithms](./algorithms/rate-limiting-algorithms.md) | Token bucket, leaky bucket, sliding window                      |
| [Circuit Breaker](./algorithms/circuit-breaker.md)                   | Failure detection, states, fallback strategies                  |
| [Consensus (Raft / Paxos)](./algorithms/consensus-raft-paxos.md)     | Leader election, log replication, split-brain prevention        |
| [Saga Pattern](./algorithms/saga-pattern.md)                         | Distributed transactions, choreography vs orchestration         |
| [Idempotency](./algorithms/idempotency.md)                           | Safe retries, dedup keys, natural vs key-based vs server-derived |
| [Bloom Filter](./algorithms/bloom-filter.md)                         | Probabilistic membership, false positives, k hash functions, LSM-tree use |
| [Leader Election](./algorithms/leader-election.md)                   | Bully algorithm, ring algorithm, failure detection, split-brain      |

---

## HLD: Interview Systems

End-to-end system design walkthroughs. Each page includes prerequisites, a TLDR, full architecture, and an interview scenario bank.

| System                                                            | Key Themes                                                 |
| ----------------------------------------------------------------- | ---------------------------------------------------------- |
| [URL Shortener](./hld/url-shortener.md)                           | Hashing, redirects, analytics, scaling reads               |
| [YouTube / Video Streaming](./hld/youtube-video-streaming.md)     | Chunked upload, transcoding, CDN, adaptive bitrate         |
| [Distributed Cache](./hld/distributed-cache.md)                   | Consistent hashing, eviction, replication, thundering herd |
| [Distributed ID Generator](./hld/distributed-id-generator.md)     | Snowflake IDs, worker ID leasing, clock skew               |
| [Key-Value Store](./hld/key-value-store.md)                       | LSM-tree vs B-tree, quorum consistency, conflict resolution |
| [Distributed Task Scheduler](./hld/distributed-task-scheduler.md) | Leader election, at-least-once + idempotency, DAG dependencies |

---

## HLD: Interview Walkthroughs

Step-by-step answers to classic HLD questions, in the order an interview runs: scope, scale, API and data model, architecture, deep dives, failure modes, tech lead layer. Each starts with a one-screen recap.

| Walkthrough                                                      | Key Themes                                                        |
| ---------------------------------------------------------------- | ----------------------------------------------------------------- |
| [HLD Interview Framework](./hld/hld-questions/hld-framework.md)                 | The method: seven steps, what to say at each, reusable moves      |
| [HLD Walkthrough Plan](./hld/hld-questions/hld-walkthrough-plan.md)             | Question list, ground rules, file layout standard                 |
| [Q1: URL Shortener](./hld/hld-questions/q1-url-shortener.md)                    | Read-heavy key-value lookup, code generation, caching             |
| [Q2: News Feed (Twitter)](./hld/hld-questions/q2-news-feed.md)                  | Fan-out on write vs read, the celebrity problem                   |
| [Q3: Chat (WhatsApp)](./hld/hld-questions/q3-chat.md)                           | Persistent connections, delivery guarantees, message ordering     |
| [Q4: Video Streaming (YouTube)](./hld/hld-questions/q4-video-streaming.md)      | Blob storage, transcoding pipeline, CDN                           |
| [Q5: Ride Hailing (Uber)](./hld/hld-questions/q5-ride-hailing.md)               | Geospatial indexing, real-time matching                           |

---

## Reading Notes: HLD

Notes from external HLD articles and courses, kept in the order they were read. Some pages are still stubs.

| Note | Description |
| --- | --- |
| [Study Plan Overview](./reading-notes/hld/study-plan-overview.md) | Entry page for the 6-week plan notes and its reading flow |
| [Interview Framework](./reading-notes/hld/interview-framework.md) | Seven-step HLD interview pacing for a 45-minute round |
| [Back of the Envelope Estimation](./reading-notes/hld/back-of-the-envelope-estimation.md) | Latency numbers, powers of 2, time conversion, estimate chain |
| [Non-Functional Requirements](./reading-notes/hld/non-functional-requirements.md) | Scalability, availability, reliability, latency, throughput, consistency, durability |
| [Trade-Offs Decision Guide](./reading-notes/hld/trade-offs-decision-guide.md) | Strong vs eventual, sync vs async, push vs pull, monolith vs microservices |
| [System Design Heuristic](./reading-notes/hld/system-design-heuristic.md) | Problem-to-fix lookup table |
| [Latency](./reading-notes/hld/latency.md) | Round trips, human threshold, twelve ways to cut latency |
| [Scalability](./reading-notes/hld/scalability.md) | Scaling techniques and principles |
| [Horizontal Scalability](./reading-notes/hld/horizontal-scalability.md) | Adding more servers (stub) |
| [Vertical Scalability](./reading-notes/hld/vertical-scalability.md) | Adding resources to one server (stub) |
| [Caching](./reading-notes/hld/caching.md) | Where caches live, read and write strategies, sizing by miss rate, metrics, failure modes |
| [Cache Eviction](./reading-notes/hld/cache-eviction.md) | LRU, LFU, FIFO, random |
| [Cache Invalidation](./reading-notes/hld/cache-invalidation.md) | Purge, refresh, ban, TTL expiration, stale-while-revalidate |
| [Content Delivery Network (CDN)](./reading-notes/hld/content-delivery-network.md) | PoPs, routing, push vs pull, offload sizing |
| [CDN Network Topologies](./reading-notes/hld/cdn-network-topologies.md) | Flat, hierarchical, mesh, hybrid |
| [Load Balancing](./reading-notes/hld/load-balancing.md) | Health checks, session persistence, N-1 capacity planning |
| [Load Balancing Algorithms](./reading-notes/hld/load-balancing-algorithms.md) | Static and dynamic algorithms compared |
| [Types of Load Balancers](./reading-notes/hld/load-balancer-types.md) | Hardware, software, cloud, DNS, L4 vs L7, anycast |
| [Reverse Proxy](./reading-notes/hld/reverse-proxy.md) | Definition only (stub) |
| [Rate Limiter](./reading-notes/hld/rate-limiter.md) | Rate and burst, distributed limiting, failure modes |
| [Rate Limiting Algorithms](./reading-notes/hld/rate-limiting-algorithms.md) | Token bucket, leaky bucket, fixed and sliding windows |
| [Message Queue](./reading-notes/hld/message-queue.md) | Delivery guarantees, backlog sizing, poison messages |
| [Replication](./reading-notes/hld/replication.md) | Replication lag, failover, reading from followers |
| [Replication Methods](./reading-notes/hld/replication-methods.md) | Synchronous, asynchronous, semi-synchronous |
| [Replication Models](./reading-notes/hld/replication-models.md) | Single leader, multi leader, leaderless |
| [Partitioning](./reading-notes/hld/partitioning.md) | Horizontal vs vertical partitioning |
| [Partitioning Methods](./reading-notes/hld/partitioning-methods.md) | Empty (stub) |
| [Sharding](./reading-notes/hld/sharding.md) | Shard count, shard key, hot shards, resharding |
| [Sharding Strategies](./reading-notes/hld/sharding-strategies.md) | Range, hash, consistent, directory, geo |
| [Database Sharding](./reading-notes/hld/database-sharding.md) | Why sharding, routing layer, logical vs physical shards |
| [Consistent Hashing](./reading-notes/hld/consistent-hashing.md) | Hash ring, virtual nodes, keys moved on resize |
| [Consistency Models](./reading-notes/hld/consistency-models.md) | Linearizable to eventual, anomalies, replication lag fixes |
| [CAP Theorem](./reading-notes/hld/cap-theorem.md) | CP vs AP, choosing per operation |
| [PACELC Theorem](./reading-notes/hld/pacelc-theorem.md) | Latency vs consistency in normal operation, system classification |
| [Database Indexing](./reading-notes/hld/database-indexing.md) | B-tree lookups, selectivity, composite and clustered indexes |
| [Database Indexes Data Structures](./reading-notes/hld/database-indexes-data-structures.md) | B-tree, hash, bitmap, R-tree, GIN, GiST |
| [B-Tree](./reading-notes/hld/b-tree.md) | Empty (stub) |
| [Sources](./reading-notes/hld/sources.md) | Empty (stub) |

---

## Learning Paths

Structured sequences through the vertical - pick one, work it in order, track completion per article.

| Path                                                       | Description                                                                                            |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| [Components Foundation](./paths/components-foundation.md)    | Every building block in build-up order - networking, storage, messaging, cross-cutting concerns. ~6-8 weeks. |
| [HLD Interview Loop](./paths/hld-interview-loop.md)           | Standard-bar prep - core algorithms plus a curated run of the HLDs most loops actually ask. ~8-10 weeks. |
| [Distributed Depth](./paths/distributed-depth.md)             | Senior-bar depth - consensus, replication, sharding internals, and the HLDs that demand them. ~6-8 weeks. |

---

## How to Use

**Flow 1 - Build up:** Pick a component → read it end-to-end → follow links to related components → then tackle an HLD.

**Flow 2 - Drill down:** Pick an HLD → read the architecture → click through to any component or algorithm page you need to revisit.

---

## Contributing

- Component pages: follow `./_meta/AI-instructions-components.md`
- HLD pages: follow `./_meta/AI-instructions-hld.md`
