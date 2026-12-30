# Heartbeat

> A small periodic message that says a node is still alive.

## Table of Contents

- [What is it](#what-is-it)
- [Numbers](#numbers)
    - [Example: Kubernetes](#example-kubernetes)
- [Sources](#sources)

## What is it

- A heartbeat is a small periodic message ("still here") sent to a monitor or to peers.
- A [failure detector](./failure-detection.md) watches them to decide which nodes are alive.

## Numbers

- A **heartbeat policy** is two numbers
    - how often a node sends a heartbeat, and 
    - how many heartbeats may be missed. 
- Their product is the detection timeout. 
    - eg. With a $2 s$ interval and 5 missed heartbeats, the timeout is 10 seconds.
- The coordinator counts from the last heartbeat it received. 
    - So a node that fails just after sending one is declared dead about $10 s$ later, and 
    - a node that fails just before its next one is declared dead about 8 seconds later.

### Example: Kubernetes

- The default Kubernetes liveness probe follows the same arithmetic.
- It checks every $10 s$ and restarts a container after 3 failures in a row
- So a hung container is restarted between about 20 and 30 seconds after it stops answering, depending on when the next check falls.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/heartbeats.md
