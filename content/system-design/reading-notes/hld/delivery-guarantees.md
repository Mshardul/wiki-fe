# Delivery Guarantees

> What a sender can promise about how many times a message arrives.

## Table of Contents

- [What is it](#what-is-it)
    - [At most once](#at-most-once)
    - [At least once](#at-least-once)
    - [Exactly once](#exactly-once)
- [Exactly once means at least once plus deduplication](#exactly-once-means-at-least-once-plus-deduplication)
- [Sources](#sources)

## What is it

- A network cannot guarantee that a message is delivered exactly once.

### At most once

- May lose messages, never duplicates
- A sender that never retries risks losing the message, which is called **at-most-once** delivery.

### At least once

- Never loses, may duplicate (consumers must be [idempotent](./idempotency.md))
- A sender that retries risks duplicates, which is called **at-least-once** delivery.
- At least once plus idempotent consumers is the common, practical default.

### Exactly once

- No loss, no duplicates; hardest and most expensive

## Exactly once means at least once plus deduplication

- There is no third option at the network level.
- What you can build is an **exactly-once** effect: 
    - **at-least-once delivery** combined with **idempotent** processing. 
- When a system advertises exactly-once behavior, it means this, within its own boundary.
- Kafka transactions, for example, give exactly-once results for a read, process, and write cycle that stays inside Kafka.
- As soon as your consumer writes to an outside database or calls an outside API, deduplication becomes your job again.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/message-queues.md
- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/idempotency.md
