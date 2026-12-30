# Idempotency

> Design operations so that doing them twice has the same effect as doing them once, making retries safe.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
- [Idempotency Key](#idempotency-key)
    - [What is it](#what-is-it-1)
    - [How it works](#how-it-works)
- [Exactly once means at least once plus deduplication](#exactly-once-means-at-least-once-plus-deduplication)
- [How long to keep keys](#how-long-to-keep-keys)
- [Techniques](#techniques)
    - [Natural idempotency](#natural-idempotency)
    - [Conditional writes](#conditional-writes)
    - [Database constraints](#database-constraints)
- [Failure Modes](#failure-modes)
    - [The gap between the Effect and the Record](#the-gap-between-the-effect-and-the-record)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
    - [Cons](#cons)
- [Where it is used](#where-it-is-used)
- [Sources](#sources)

## What is it

- Networks fail in an ambiguous way: when a request times out, the caller cannot know whether the server processed it.
- The only safe recovery is to retry, and 
- retries are only safe if the operation is **idempotent**
- executing it N times leaves the system in the same state as executing it once.
- Charging a card, sending an email, and inserting a row are not naturally idempotent; good designs make them so.
- A timeout hides three different outcomes. 
    - The request may never have arrived. 
    - It may have arrived and failed. Or 
    - it may have succeeded, with only the response lost on the way back.
- The caller sees the same silence in all three cases, so the server must make a repeat of the third case harmless.

## When to use it

- Any operation a client may retry after a timeout, which in practice means every write API.
- Consumers of message queues that deliver at least once.
- Operations with external side effects: charging money, sending a message, shipping an order.
- Webhook receivers, because senders retry until they receive a success response.

## Idempotency Key

### What is it

- The standard mechanism is an **idempotency key**
    - the client generates a unique ID per logical operation and sends it with every attempt.
    - The server records the key with the result of the first execution and replays the stored result for any duplicate.

### How it works

- The key check and the operation must be atomic (a unique constraint in the database, or an atomic set-if-absent), otherwise two concurrent retries can both pass the check.
- A complete key record holds four things: 
    - the key, 
    - a hash of the request body, 
    - a status (in progress or done), and 
    - the saved response. 
- The hash catches a client bug where the same key is sent with a different request;
    - the server should reject that request rather than replay an unrelated result.
- The status handles a duplicate that arrives while the first attempt is still running. 
- A common choice is to answer 409 Conflict and let the client retry later.

## Exactly once means at least once plus deduplication

- Exactly once is an effect you build from at-least-once delivery and idempotent processing.
- See [Delivery Guarantees](./delivery-guarantees.md).

## How long to keep keys

- The deduplication window must be longer than the longest time a client may keep retrying.
- A retry that arrives after its key has expired is treated as a new request.
- Stripe documents that its keys may be removed once they are at least 24 hours old.

#### The Numbers

- Assume 1,000 payments per second.
- Key records per day = 1,000 payments per sec * 86,400 secs per day = 86.4M.
- Assume about 500B per record, including the saved response. 
- Memory per day = 86.4M * 500B = 43GB
    - fits in one database table with an expiry on old rows.
- The client's retry schedule must end well inside that window.

## Techniques

### Natural idempotency

- `SET x = 5` instead of `INCREMENT x`.
- upsert instead of insert;

### Conditional writes

- `Compare-and-set` with a version number.
- duplicate applies fail cleanly.

### Database constraints

- Unique index on a business key turns duplicates into handled errors

## Failure Modes

### The gap between the Effect and the Record

- The key protects you only if the key record and the effect are saved together.
- If they are saved separately, a crash between them brings the duplicate back

#### The Fix

- One transaction. 
    - If the effect is a write to your own database, insert the key row and make the write in the same transaction.
- Record first. 
    - Insert the key as "in progress" before calling an outside system.
    - On a retry, the server finds the in-progress record and checks the outside system's status instead of repeating the call.
- Pass the key downstream. 
    - Send the same key to the payment provider, so its own deduplication covers the gap.
    - Each hop is then idempotent on its own.

## Trade-offs

### Pros

- Retries become safe, so clients can retry freely
- Queues that deliver at least once become usable
- Duplicates get a clear, repeatable answer

### Cons

- An extra write and stored record on every request
- The key store is on the critical path and needs high availability
- The client must create the key and keep it across retries

## Where it is used

- **Payments and orders**: Stripe's Idempotency-Key header is the canonical example.
- **Message queues**: most deliver at-least-once, so every consumer sees duplicates eventually;
    - consumers must deduplicate or be idempotent.
- Any write API called by clients with retry logic.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/idempotency.md
