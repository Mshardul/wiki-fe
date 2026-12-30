# Reverse Proxy

> A server in front of other servers that forwards client requests to them.

## Table of Contents

- [What is it](#what-is-it)
- [Relationship to other building blocks](#relationship-to-other-building-blocks)
- [Sources](#sources)

## What is it

- is a server that sits in front of other web servers and forwards client requests to those servers.
- sits in front of servers and represents them to clients
- the client sees the proxy, not the individual servers
- Almost every large system puts a reverse proxy at the point where outside traffic enters.

## Relationship to other building blocks

- A [Load Balancer](./load-balancing.md) is a reverse proxy specialized for distributing traffic. 
- An [API gateway](./api-gateway.md) is a reverse proxy specialized for API concerns like auth and rate limiting.
- A [CDN edge server](./content-delivery-network.md) is a caching reverse proxy deployed globally. 
- A **Service Mesh** places a small proxy, called a sidecar, next to every service instance.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/proxies.md
