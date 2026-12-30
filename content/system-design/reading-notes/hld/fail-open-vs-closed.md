# Fail Open vs Fail Closed

> What a system does with requests when something it depends on is down.

## Table of Contents

- [What is it](#what-is-it)
- [How to decide](#how-to-decide)
- [Sources](#sources)

## What is it

- **Fail Closed:** Every request is rejected. [Full Outage]
- **Fail Open:** Requests pass without limits.

## How to decide

- Decide this per dependency.
- Fail open for rate limiting.
    - Most systems fail open, allowing traffic without limits for a short time, because rejecting everything is a full outage.
    - A few minutes without limits is cheaper than an outage.
- Authentication fails closed
    - because letting unverified requests through is a security failure.
- Login limits are an exception worth naming. 
    - They often fail closed, since they protect against guessing attacks.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/api-gateway.md
- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/rate-limiting.md
- https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/rate-limiting-algorithms.md
