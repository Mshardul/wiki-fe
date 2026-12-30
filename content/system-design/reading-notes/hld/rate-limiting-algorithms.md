# Rate Limiting Algorithms

> The counting methods a rate limiter can use, and how to choose between them.

## Table of Contents

- [What is it](#what-is-it)
- [Token bucket](#token-bucket)
- [Leaky bucket](#leaky-bucket)
- [Fixed window counter](#fixed-window-counter)
- [Sliding window log](#sliding-window-log)
- [Sliding window counter](#sliding-window-counter)
- [How to choose](#how-to-choose)
- [Sources](#sources)

## What is it

- Which counting algorithm a rate limiter should use is decided by 
    - the burst you allow, and 
    - the memory each client costs.
- [Token bucket](#token-bucket) and [Leaky bucket](#leaky-bucket) shape traffic against a rate.
- The three window algorithms ([Fixed window Counter](#fixed-window-counter), [Sliding window log](#sliding-window-log) and [Sliding window counter](#sliding-window-counter)) count events in a window instead.

## Token bucket

#### How it works

- A Bucket holds up to N tokens.
- It refills at a set rate (say, 10 per second) up to a cap (say, 100).
- Each request spends one token, and a request with no token is rejected.

#### Properties

- safe default
- Wrong when the service behind it cannot survive a burst
    - A full bucket lets one big burst through.
- Allows short bursts (up to the bucket size)
- Memory-wise, only 2 numbers required per client.
    - tokens left, and
    - last refill time

## Leaky bucket

#### How it works

- We maintain a queue for the requests.
- The queue drains at a fixed rate, so the output rate never changes.
- An alternative: Instead of a queue, we can write it as a meter using 2 numbers.
    - Rejects, instead of delaying.

#### Properties

- Use it when the thing behind the limiter needs flat input
    - eg. a paid third-party API.
- Wrong for user-facing reads
    - because queued requests wait and the user sees a slow page, not a clear error.
- Bursts are absorbed, then smoothed
- Memory-wise, it requires
    - a Queue, or
    - 2 numbers as a meter
- Waiting adds delay, so callers may timeout.

## Fixed window counter

#### How it works

- One counter per client per window, reset when the window changes.
    - Counter keyed like `user:11:01`

#### The Boundary Problem

- Assume a limit of 100 per minute.
- A client sends 100 requests at 11:00:59, and 100 more at 11:01:00.
- The counter reset in between.
- That is 200 requests in two seconds, twice the limit you meant.

#### Properties

- Simple
- Allows bursts at window edges
    - Up to twice the limit passes across a boundary.
- Memory-wise, it requires one counter per client per window.

## Sliding window log

#### How it works

- Keep the timestamp of every allowed request
    - usually in a Redis sorted set.
- Per request
    - drop old timestamps, 
    - count the rest, 
    - compare to the limit. 

#### Properties
- It is exact
    - because the window moves with the clock. 
- It is also the expensive one. 
    - A limit of 100 per minute means up to 100 timestamps per active client, so a million active clients hold up to 100 million entries. 
- Memory-wise, it requires one timestamp per request in the window.
    - Memory grows with the limit and the traffic.

## Sliding window counter

#### How it works

- Keep the current window count and the previous one.
- Weight the previous count by how much of it still overlaps the moving window, then add the current count. 

#### Example

- Assume a limit of 100 per minute, 80 requests in the previous minute, 30 so far in the current minute, and that we are 15 seconds into it. 
- The previous window still covers 75% of the last 60 seconds, so the estimate is 80 x 0.75 + 30 = 90.
- The request is allowed. 
- The estimate assumes the previous minute's requests were spread evenly, which is close enough for most limits.

#### Properties

- Last window count blended with the current one.
- Good accuracy-to-cost balance
- Memory-wise it requires only 2 counters.
- no boundary doubling
- an answer close to the true one. 
- This is the usual production compromise.

## How to choose

```mermaid
flowchart TD
    A{Must bursts be allowed?}
    B[Token Bucket \n 2 numbers per key]
    C[Leaky Bucket \n Queue at a fixed rate]
    D{How much memory per client?}
    E[Fixed Window \n Least exact]
    F[Sliding Window Counter \n Near exact]
    G[Sliding Window Log \n Exact, Costly]
    A ---> |Yes \n short bursts are fine| B
    A ---> |No \n Output must be steady| C
    A ---> |the count only has to be roughly right| D
    D ---> |1 Counter| E
    D ---> |2 Counters| F
    D ---> |One entry per request| G
```

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/rate-limiting.md
- https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/rate-limiting-algorithms.md