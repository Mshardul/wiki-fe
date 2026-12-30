# Proxies

> A server that accepts requests on behalf of a client or of another server.

## Table of Contents

- [What is it](#what-is-it)
- [How it works](#how-it-works)
    - [Server loses client's address](#server-loses-clients-address)
    - [Proxy can pool connections](#proxy-can-pool-connections)
    - [Proxy has its own timeouts and retries](#proxy-has-its-own-timeouts-and-retries)
- [Types of Proxies](#types-of-proxies)
    - [Forward Proxy](#forward-proxy)
    - [Reverse Proxy](#reverse-proxy)
    - [Forward Proxy v/s Reverse Proxy: at a glance](#forward-proxy-vs-reverse-proxy-at-a-glance)
- [Timeouts must shrink inward](#timeouts-must-shrink-inward)
- [Failure Modes](#failure-modes)
    - [Retry Amplification](#retry-amplification)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
    - [Cons](#cons)
- [Sources](#sources)

## What is it

A proxy accepts requests on behalf of someone else. 

## How it works

- A proxy that terminates a connection ends the client's TCP and TLS session and opens a separate one to the server.
- Three consequences follow.

### Server loses client's address

- The server sees the proxy's IP, not the user's.
- An L7 proxy adds the original address in a header such as `X-Forwarded-For`.
- An L4 proxy can use the `PROXY` protocol
    - which prepends the address to the connection.
- Trust that header only when your own proxy set it, because a client can send a forged one.

### Proxy can pool connections

- Thousands of client connections can share a small pool of long-lived connections to the servers. 
- A new TLS connection needs at least 2 round trips before the first request.
- Inside a data center a round trip is about 500 microseconds, so a pooled connection saves at least a millisecond per request.
- It also saves the CPU cost of the TLS handshake on every server.

### Proxy has its own timeouts and retries

- The cost of the hop itself is small. 
- Inside one data center, the extra round trip plus processing is usually $\lessapprox 1ms$
- Compared with a cross-continent round trip of about 150 milliseconds, that is rarely the problem. 
- **The problem is behavior, not latency.**

## Types of Proxies

### Forward Proxy

- sits in front of clients and represents them to the outside world
- the server sees the proxy, not the client

### Reverse Proxy 

- sits in front of servers and represents them to clients
- See [Reverse Proxy](./reverse-proxy.md).

### Forward Proxy v/s Reverse Proxy: at a glance

|  | Forward proxy | Reverse proxy |
| --- | --- | --- |
| Acts on behalf of | The client | The server |
| Who is hidden | The client's identity | The server topology |
| Typical uses | Egress filtering, anonymity, client-side caching | TLS termination, load balancing, caching, WAF |
| Examples | Squid, corporate proxies | Nginx, HAProxy, Envoy, Cloudflare |

## Timeouts must shrink inward

- Each layer should wait longer than the layer below it, so no work continues for a caller who has left.
- See [Timeouts](./timeouts.md).

## Failure Modes

### Retry Amplification

- When every layer retries a failed call, one user request can become many calls to a service that is already failing.
- See [Retries](./retries.md).

## Trade-offs

### Pros

- Central place for cross-cutting concerns (TLS, caching, security)
- Hides and decouples internal topology
- Servers can change without clients noticing

### Cons

- Extra network hop adds latency
- Single point of failure if not replicated
- One more component to operate and monitor


---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/proxies.md
