# Backpressure

> Pushing back on callers when a system cannot keep up.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
- [How it works](#how-it-works)
    - [Example: TCP](#example-tcp)
- [When the buffer fills](#when-the-buffer-fills)
- [Numbers](#numbers)
    - [The sizing rule](#the-sizing-rule)
- [Failure Modes](#failure-modes)
    - [Overload that does not end](#overload-that-does-not-end)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
    - [Cons](#cons)
- [Sources](#sources)

## What is it

- When a system cannot keep up, it must push back on its callers instead of buffering until it dies.
- **Overload** starts when producers send work faster than a consumer can process it.
- Without a plan, the excess piles up in queues and memory.
- Latency grows, then the process runs out of memory and dies, and the failure spreads to everything upstream.
- **Backpressure** is the set of mechanisms that surface a "slow down" signal to the source of the work.

#### The core rule

- every buffer must be bounded, and every bounded buffer needs a policy for what happens when it fills. 
- An unbounded queue does not remove overload. 
- It hides overload until it is fatal.

## When to use it

- Any queue or buffer that sits between a producer and a consumer.
- Services that accept requests faster than a downstream dependency can serve them.
- Ingest pipelines for logs, metrics, and events, where bursts are normal.
- Any system whose traffic peaks can exceed its capacity, which is most systems.

## How it works

- Pull beats push. 
- In pull-based consumption, backpressure is automatic
    - the consumer takes only what it can handle, and the backlog (consumer lag) grows where you can see it.
- In push-based chains, you need explicit signals
    - a [timeout](./timeouts.md) on every call, bounded connection pools, and 
    - a [circuit breaker](./circuit-breaker.md) for when a dependency stops keeping up.

### Example: TCP

- TCP already does this for a single connection. 
- The receiver advertises how much buffer space it has left, and the sender stops when that window reaches zero.
- Backpressure in a system design applies the same idea across services.

## When the buffer fills

- Block the producer. 
    - The producer waits until space opens. 
    - This is the natural behavior in pull systems, where the consumer takes work only when it is ready.
- Shed load. 
    - Reject new work with an explicit error: `HTTP 429` (too many requests) or `HTTP 503` (service unavailable), plus a `Retry-After` header so callers know when to retry. 
    - [Rate limiting](./rate-limiter.md) is the preemptive form of this: it sheds load before any buffer fills.
- Drop data. 
    - Discard some items. 
    - This is fine for telemetry and metrics, where fresh data is worth more than complete data.
    - Say which drop policy you use: drop the oldest items or drop the newest.

## Numbers

> Think in waiting time, not queue length

- A queue length means nothing alone.
- What matters is how long a new item waits, and that is the queue length divided by the rate at which the consumer drains it.

#### Example

- A consumer processes 1,000 items per second. 
- Producers send 1,200 items per second. 
- The extra 200 items per second pile up

| Time overloaded | Items waiting | Wait for a new item |
| --- | --- | --- |
| 1 minute | 12,000 | 12 seconds |
| 10 minutes | 120,000 | 2 minutes |
| 1 hour | 720,000 | 12 minutes |

- Assume each caller gives up after 2 seconds. 
- The wait reaches 2 seconds once 2,000 items are queued, which takes only 10 seconds of overload. 
- From that point on, every item the consumer processes belongs to a caller who already left. 
- The consumer runs at full speed and does no useful work. 
- Useful completed work is often called goodput, and here it has fallen to zero while throughput looks normal.

### The sizing rule

- Derive the bound from the latency budget, not from available memory.
- If items may wait at most 500 milliseconds and the consumer drains 1,000 per second, the queue should hold about 500 items. 
- A queue that holds more only stores work that will arrive too late to matter.

## Failure Modes

### Overload that does not end

- The dangerous case is not the spike itself. It is the loop that keeps the system overloaded after the spike ends
- Retries add new load on top of the original traffic, so the queue can keep growing even after the original traffic returns to normal.
- The system can then stay overloaded until load is shed by hand.

#### Example

1. Producers send $1,200 per sec$ and Consumer drains $1,000 per sec$
2. Queue grows by $200 per sec$
3. Wait passes the $2 sec$ caller timeout
4. Consumer works on requests nobody awaits
5. Callers retry, so load rises further

#### Possible Fixes

- **Bound and shed early**, so the wait never passes the caller's timeout.
- **Drop expired work.** Record when each item arrived, and skip any item older than the caller's timeout instead of processing it.
- **Limit [retries](./retries.md)** with backoff, jitter, and a retry budget.
- **Serve the newest first under overload.** Some systems switch the queue to last-in, first-out when it is long, so recent requests still finish inside their timeout.

## Trade-offs

### Pros

- Bounded buffer plus shedding gives predictable latency and memory
- Overload becomes visible early, as lag and rejection counts
- Expired work is never processed, so capacity goes to live requests

### Cons

- Some work is rejected under load, and callers must handle that
- Picking bounds and policies takes real capacity thinking
- Callers need retry logic that respects Retry-After

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/backpressure.md
