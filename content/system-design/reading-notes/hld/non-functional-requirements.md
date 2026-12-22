# Non-Functional Requirements

## Scalability

- answers "can it handle growth in users, data, and traffic?"
- drives "Sharding", "Replication", "Stateless Services"
- can be of 2 types
    - **Vertical Scaling** (a bigger machine) is simple but capped.
    - **Horizontal Scaling** (more machines) is how large systems grow.
- **Stateless Services** scale horizontally easily, so push data into data store or Cache.

## Availability

- answers "what fraction of time is it up?"
- drives "Redundancy", "Failure", no "Single point of failure"
- measure in `9s` downtime
    - $99.9\%$: $~8.7\ hrs/yr$
    - $99.99\%$: $~52\ mins/yr$

## Reliability

- answers "does it work correctly, even under failure?"
- drives "Retries", "Idempotency", "Durability"
- "Idempotency" and "Retries" are central
    - so a repeated request doesn't cause a wrong result.

## Latency

- answers "how fast is a single request?"
- drives "Caching", "CDNs", "Data locality"
- is the time for request
- state a target.
    - Eg. `p99` under $200\ ms$

## Throughput

- answers "how many requests per unit time?"
- drives "Horizontal Scaling", "Queue"
- is calculated as requests per second
- State a target
    - Eg. 10,000 requests per second

## Consistency

- answers "do reads reflect the latest writes?"
- drives "Replication", "Consistency Model"
- is about whether reads see the latest writes.
- Pick the weakest model the product tolerates, since weaker is faster and more available

## Durability

- answers "is committed data ever lost?"
- drives "Replication", "Write-Ahead Logs (WAL)", "Backup"
- is about not losing acknowledged data, provided by "Replication" and "Write-Ahead Logs (WAL)"

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/non-functional-requirements.md