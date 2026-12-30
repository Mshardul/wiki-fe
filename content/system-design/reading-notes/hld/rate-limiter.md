# Rate Limiter

> Count each client's requests and refuse the ones above an agreed limit.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
- [Rate Limiting Algorithms](#rate-limiting-algorithms)
- [A limit is two numbers: rate and burst](#a-limit-is-two-numbers-rate-and-burst)
- [Distributed rate limiting](#distributed-rate-limiting)
- [Failure Modes](#failure-modes)
    - [The Lost Update](#the-lost-update)
    - [Cost of Shared Store](#cost-of-shared-store)
- [Sources](#sources)

## What is it

- A **Rate Limiter** counts the requests each client makes and refuses the ones above an agreed limit. 
- Rate limiting defends against traffic spikes, abusive clients, and runaway costs. 
- It keeps a service available for everyone by refusing or slowing excess traffic, usually returning HTTP 429 (Too Many Requests). 
- A good response also sets the Retry-After header, so well-behaved clients know when to try again.

## When to use it
- **Public APIs**: where one client must not use capacity meant for all clients.
- **Expensive endpoints**: where each call costs real money or CPU.
    - such as search, login, or model inference
- **Abuse targets**: where a limit slows guessing attacks.
    - such as login and password reset
- In front of a **dependency with a known capacity**
    - such as a partner API with its own quota.

## Rate Limiting Algorithms

more at [Rate Limiting Algorithms](./rate-limiting-algorithms.md)

## A limit is two numbers: rate and burst


- A token bucket makes both numbers explicit.

#### What's the problem?

- Assume a capacity of 20 tokens and a refill rate of 10 tokens per second. 
- In any period of T seconds, it can send at most $20 + 10 x T$ requests.
- Over one minute that is 620, against an average of 600.

#### Window counters

- A fixed window can let through twice the limit at its boundary, and a sliding window counter fixes that cheaply.
- See [Fixed window counter](./rate-limiting-algorithms.md#fixed-window-counter) and [Sliding window counter](./rate-limiting-algorithms.md#sliding-window-counter).

## Distributed rate limiting

- A single server's in-memory counter does not work across a fleet. 
- Options: 
    - a shared store like Redis holding the counters (watch for the extra round trip and race conditions, use atomic operations), or 
    - approximate local limits per node that sum to the global budget.

## Failure Modes

### The Lost Update

- A lost update happens when two servers read the same counter, both add one, and one write erases the other.
- With a read-then-write counter, two servers can each allow the 100th request
- Under heavy load from one client, this happens often, and the limit stops holding. 

#### The fix

- The fix is to make the check and the update one atomic step. 
- For a fixed window, Redis `INCR` increments and returns the new value in one command. 
- For a token bucket, which reads and writes several fields, run the logic as a Lua script, which Redis executes atomically.

### Cost of Shared Store

- Each request pays a round trip, about 500 microseconds inside a data center. 
- At 50,000 requests per second, that is 50,000 store operations per second on every request's path. 

#### The fixes

- Two common ways to reduce it:
    - **Local batches**. Each server takes tokens from the shared store in batches, and spends them locally.
        - Fewer round trips, slightly less accurate.
    - **Local limits**. With 10 servers, each allows one tenth of the limit. 
        - No round trips, but it breaks when the load balancer spreads one client unevenly.
- Then decide what happens when the store is unreachable: [fail open or fail closed](./fail-open-vs-closed.md). Most limits fail open, while login limits often fail closed.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/rate-limiting.md
- https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/rate-limiting-algorithms.md