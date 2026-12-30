# Interview Framework

> Seven steps for a system design round, and how long to spend on each.

## Table of Contents

- [Interview Pacing](#interview-pacing)
- [1. Requirements and Scope](#1-requirements-and-scope)
- [2. Estimation](#2-estimation)
- [3. API](#3-api)
- [4. Data Model](#4-data-model)
- [5. HLD](#5-hld)
- [6. Deep Dive](#6-deep-dive)
- [7. Bottlenecks and Trade-Offs](#7-bottlenecks-and-trade-offs)
- [Sources](#sources)

## Interview Pacing

Common pacing for a 45-min round with 7 steps

| Step No. | Step | Description | Time |
| --- | --- | --- | --- |
| 1 | Requirements and Scope | Clarify functional and non-functional needs. Agree on what is in/out of scope | 05 mins |
| 2 | Estimation | Back-of-the-envelope traffic, storage, bandwidth | 03 mins |
| 3 | API | Define the core endpoints | 04 mins |
| 4 | Data Model | Entities, relationships, store that fits the access patterns | 05 mins |
| 5 | HLD | Draw the main components and the request flow | 10 mins |
| 6 | Deep Dive | Go deep on 1-2 components the interviewer cares about | 13 mins |
| 7 | Bottleneck & Trade-Offs | Identify what breaks first at scale and how would you fix it | 05 mins |

## 1. Requirements and Scope

- **Functional Requirements:** the core use cases (what the system must do)
- **Non-Functional Requirements:** scale, latency, availability, consistency, durability, etc

- Explicitly state assumptions and confirm scope before designing
- Eg. "So we are building the write path and the read path for one feed. We are ignoring spam and moderation. And we are optimizing for read latency over write latency. Is that the right problem?"

## 2. Estimation

- Translate scale into numbers.
- Eg. request per second, read-to-write ratio, storage per year
- use round numbers

## 3. API

- Keep it small and clear; name each endpoint with input and output.
- Mark the hot path.

## 4. Data Model

- Pick the store based on access pattern; justify SQL vs NoSQL.
- List must-answer queries before naming the DB.
- Then move to PostgreSQL vs DynamoDB vs Cassandra.

## 5. HLD

- Draw boxes and arrows - clients, load balancer, services, stores, caches, queues.
- Walk interviewer through one request end-to-end.
- Draw write path first, then read path, then say which one is harder and why.

## 6. Deep Dive

- Let the interviewer steer. If not, pick one yourself (with a "why")
- Usually go to 1 of 4 places
    - What happens when a component fails?
    - What happens to the hot key or the celebrity users?
    - How the data is partitioned as it grows?
    - What the system is allowed to get wrong for a moment?

## 7. Bottlenecks and Trade-Offs

- Name first bottleneck at scale and your fix.
- Eg. Caching, Sharding, Replication, Queue

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/interview-framework.md