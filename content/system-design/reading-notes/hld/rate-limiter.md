# Rate Limiter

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

#### Fixed windows get this wrong

- With a limit of 100 per minute, a client can send 100 requests in the last second of one window and 100 more in the first second of the next.
- That is 200 requests in two seconds, twice the limit you meant.

#### Sliding window counter fixes that cheaply

- It keeps only two counts: the previous window and the current one. 
- Assume a limit of 100 per minute, 80 requests in the previous minute, 30 so far in the current minute, and that we are 15 seconds into it. 
- The previous window still covers 75% of the last 60 seconds, so the estimate is 80 x 0.75 + 30 = 90.
- The request is allowed. 
- The estimate assumes the previous minute's requests were spread evenly, which is close enough for most limits.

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
- Then decide what happens when the store is unreachable.
- Most systems fail open, allowing traffic without limits for a short time, because rejecting everything is a full outage. 
- Login limits are an exception worth naming. 
    - They often fail closed, since they protect against guessing attacks.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/rate-limiting.md
- https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/rate-limiting-algorithms.md