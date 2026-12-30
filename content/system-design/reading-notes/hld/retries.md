# Retries

> Sending a failed request again, without adding so much load that the failure gets worse.

## Table of Contents

- [Standard Fixes](#standard-fixes)
- [Failure Modes](#failure-modes)
    - [Retry Amplification](#retry-amplification)
- [Sources](#sources)

## Standard Fixes

- Retry at one layer only
    - usually the one closest to the failing service.
- Use a retry budget. 
    - Allow retries only while they stay below a small share of total traffic, (eg. $10\%$). 
    - Beyond that, fail fast.
- Retry only safe requests.
    - A `GET` can be retried. 
    - A payment cannot, unless it carries an [idempotency key](./idempotency.md#idempotency-key).
- Add backoff with jitter
    - so retries spread out instead of arriving together.

## Failure Modes

### Retry Amplification

- Suppose each layer retries a failed call up to 3 times in total.
- Before reaching the service, Requests pass through
    - the client,
    - a reverse proxy, and
    - a Gateway
- When the service is slow, every layer retries at once.
- One user request becomes up to 27 calls to a service that was already failing.
- The retries do not help it recover. Instead, they make recovery much harder.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/proxies.md
- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/backpressure.md
