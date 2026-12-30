# Scalability

> How a system keeps its performance as data and traffic grow.

## Table of Contents

- [What is it](#what-is-it)
- [Scalability Techniques](#scalability-techniques)
    - [Load Balancing](#load-balancing)
    - [Caching](#caching)
    - [Sharding](#sharding)
    - [Microservice Architecture](#microservice-architecture)
- [Scalability Principles](#scalability-principles)
    - [Embrace Modularity](#embrace-modularity)
    - [Optimize for Latency](#optimize-for-latency)
    - [Plan for Capacity](#plan-for-capacity)
    - [Strive for Resilience](#strive-for-resilience)
    - [Prioritize Simplicity](#prioritize-simplicity)
- [Sources](#sources)

## What is it

- refers to the ability of a system to handle an increasing workload (both in terms of data volume and user request) without compromising its performance.
- 2 main types
    - [Vertical Scalability](./vertical-scalability.md)
    - [Horizontal Scalability](./horizontal-scalability.md)

## Scalability Techniques

### Load Balancing

- one of the core challenges of [Horizontal Scaling](./horizontal-scalability.md) is distributing the workload evenly across multiple servers.
- spreads user requests across multiple nodes, ensuring that no single server is overwhelmed.
- [Load balancing strategies](./load-balancing-algorithms.md) include Round Robin, Least Connection, Consistent Hashing, etc.

### Caching

- can boost system performance by storing frequently accessed data in memory
    - reducing the need for time-consuming, resource-intensive data retrieval operations.
- can be implemented at various levels
    - eg. Client-side Caching, Server-side Caching, or Distributed Caching using tools like Redis or Memcached.
- can drastically reduce Latency, minimize DB load.
- more on [Caching](./caching.md)

### Sharding

- involves splitting data into smaller, more manageable partitions (called "Shards") and distributing traffic across multiple servers.
- can help reduce the load on individual nodes, improve query performance, enable [Horizontal Scaling](./horizontal-scalability.md)
- challenges include handling cross-shard queries, and ensuring data consistency
- more on [Sharding](./sharding.md)

### Microservice Architecture

- Splitting a system into independently deployed services lets each one scale on its own.
- more on [Monolith v/s Microservices](./monolith-vs-microservices.md)

## Scalability Principles

### Embrace Modularity

- "Modularity" is the practice of breaking a system down into smaller, self-contained components.
- helps isolating and managing complexities more effectively.
    - easier to scale individual components as needed.
- promotes better maintainability
    - updates or bugfixes can be applied to specific modules without affecting the entire system
- strive to create components that can function independently and can be easily integrated with others.

### Optimize for Latency

- minimizing [Latency](./latency.md) is crucial to ensuring responsive and satisfying UX
- consider employing [Caching](./caching.md), data compression, efficient data retrieval
- aim to minimize number of round trips between clients and servers
    - by batching requests and tech like WebSockets for realtime communication.

### Plan for Capacity

- helps anticipate future resource requirements and make informed decisions about infrastructure and resource allocation.
- for effective planning - monitor system's performance, identify bottlenecks, predict future workloads based on historical data and trends.

### Strive for Resilience

- Resilient: Capable of recovering from failures and continuing to operate under adverse conditions.
- Consider implementing redundancy, fault tolerance, automated failover mechanisms.
- invest in monitoring and alerting tools to detect and respond issues promptly.

### Prioritize Simplicity

- Complexity can hinder [Scalability](./scalability.md)
    - making it challenging to maintain, debug, extend system over time.
- aim to
    - minimize dependencies between components,
    - reduce code complexity,
    - adhere to well-established design patterns and best practices.

---

## Sources

- https://www.designgurus.io/blog/grokking-system-design-scalability
