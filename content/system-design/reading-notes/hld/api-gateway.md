# API Gateway

> A single entry point that handles the concerns every service needs, before requests reach them.

## Table of Contents

- [What is it](#what-is-it)
    - [What is cross-cutting](#what-is-cross-cutting)
- [When to use it](#when-to-use-it)
- [What it handles](#what-it-handles)
- [v/s Load Balancer](#vs-load-balancer)
- [The Gateway is on every request's path](#the-gateway-is-on-every-requests-path)
    - [Availability multiplies](#availability-multiplies)
    - [Every call is multiplied by total traffic](#every-call-is-multiplied-by-total-traffic)
    - [Fan-out raises tail latency](#fan-out-raises-tail-latency)
- [Failure Modes](#failure-modes)
    - [A gateway dependency fails](#a-gateway-dependency-fails)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
    - [Cons](#cons)
- [Sources](#sources)

## What is it

- An API gateway is a specialized [Reverse Proxy](./proxies.md)
- All client traffic passes through before reaching backend services.
- handles Authentication, Rate Limiting, Routing, Logging, and other cross-service concerns.
- Instead of every microservice re-implementing these features, the gateway does it once at the edge and forwards clean.

### What is cross-cutting

- A concern is called **cross-cutting** when every service needs it but none of them is about it. 
- Authentication, rate limiting, logging, and TLS are the usual examples. 
- The gateway exists to hold those, and only those.

## When to use it

- A microservices system where clients would otherwise call many services directly.
- Public APIs that need keys, quotas, and versioning.
- Several client types, such as web and mobile, that need different shapes of the same data.
- When you want one place to see and control all incoming traffic.
- A system with one or two services rarely needs a gateway.
    - A load balancer and a shared auth library cover it, with one less component to run. 
    - The gateway earns its place when the number of services, client types, or API consumers grows.

## What it handles

- Authentication and authorization
    - validate tokens, reject bad requests before they touch a service.
- [Rate limiting](./rate-limiter.md) and quotas
    - per user, key, or IP (see rate limiting).
- Routing
    - map paths and versions to services.
- Protocol translation
    - eg. HTTP/JSON outside, gRPC inside
- WebSocket termination.
- Aggregation
    - fan out one client call to several services and merge the responses (backend-for-frontend).
- Observability
    - one shared point for logging, metrics, and tracing headers.

## v/s Load Balancer

- A [Load Balancer](./load-balancing.md) distributes identical traffic across copies of one service and works at L4/L7 with little application knowledge.
- A Gateway is application-aware
    - it routes by path and identity, enforces API policy, and transforms requests.
- Many deployments use both
    - DNS -> LB -> Gateway Fleet -> Services

## The Gateway is on every request's path

- Whatever the Gateway costs or depends on, every request pays or depends on it.

### Availability multiplies

- Two components in series are only as available as the product of their availabilities. 
- A gateway at 99.9% in front of a service at 99.9% gives about 99.8% end to end.
- The gateway's own target must therefore be higher than any service behind it.

### Every call is multiplied by total traffic

- Assume 20,000 requests per second.
- 2 approaches
    - Ask an auth service about each token.
        - 20,000 extra network calls per second
        - costs about a round trip per request, and the auth service becomes critical.
    - Verify a signed token locally
        - No extra network calls per second
        - A revoked token stays valid until it expires.

### Fan-out raises tail latency

- Suppose an aggregation call queries five services.
- Each one is independently slower than 100 milliseconds on 1% of calls. 
- The client call is slow whenever any of the five is slow. 
- That happens on $(1 - 0.99^5)$, or about $4.9\%$, of client calls.
- Aggregation is convenient, but it turns each service's rare slow call into a common one.

## Failure Modes

### A gateway dependency fails

- The gateway itself is usually a stateless fleet that scales well.
- The danger is what it calls.
- A rate-limit store or an auth service that goes down can take every API down with it.

- Decide per dependency whether to [fail open or fail closed](./fail-open-vs-closed.md): rate limiting usually fails open, authentication fails closed.
- Put a short [timeout](./timeouts.md) on every gateway dependency, so a slow store does not hold every request.

## Trade-offs

### Pros

- Cross-cutting concerns implemented once
- Services stay small and focused
- Clients see one stable surface while services evolve

### Cons

- Extra hop of latency on every request
- Every request passes through it, so it must be replicated and scaled itself
- Easy to overload with logic until it becomes a monolith at the edge

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/api-gateway.md
