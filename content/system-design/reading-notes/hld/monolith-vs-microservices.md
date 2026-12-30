# Monolith v/s Microservices

> One deployable unit, or many independent services, and what each one costs.

## Table of Contents

- [What is it](#what-is-it)
    - [Monolith](#monolith)
    - [Microservices](#microservices)
- [Sources](#sources)

## What is it

### Monolith

- one deployable unit
- simpler to build, test, and operate
- right default early on
- Monolithic Architectures can be difficult to scale.
    - They tend to become increasingly complex and unwieldy over time.

### Microservices

- independent services that scale and deploy separately
- Microservice Architecture involves breaking system down into smaller, independent deployable services.
- greater flexibility and [Scalability](./scalability.md)
    - each service can be developed, deployed, and scaled independently.
- promotes better fault isolation.
- cost is real operational complexity (networking, observability, data consistency)
- start with Monolith and split out services when team size and scale justify it.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/trade-offs.md
- https://www.designgurus.io/blog/grokking-system-design-scalability
