# Anycast

> One address announced from many locations, so each user reaches a nearby one.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
    - [When not to use it](#when-not-to-use-it)
- [Where it is used](#where-it-is-used)
- [Sources](#sources)

## What is it

- one address is announced from many locations
- the network delivers to the closest one.

## When to use it

- for dropping a failed location quickly, with no client change
    - just withdraw the assignment

### When not to use it

- for picking a server
    - Anycast knows nothing about load inside a location.

## Where it is used

- **Anycast Routing** in a [CDN](./content-delivery-network.md): multiple edge servers share a single IP address.
  - When a user sends a request to that IP address, the network’s routing system directs the request to the nearest edge server based on network latency or the number of hops.
  - helps ensure that requests are automatically routed to the most appropriate server.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/l4-vs-l7-load-balancing.md
- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/cdn.md
- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/load-balancing.md
- https://www.designgurus.io/blog/complete-load-balancing-guide
- https://www.designgurus.io/blog/content-delivery-network-cdn-system-design-basics
