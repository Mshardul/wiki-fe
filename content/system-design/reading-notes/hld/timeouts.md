# Timeouts

> How long a caller waits for a response before it gives up.

## Table of Contents

- [Timeouts must shrink inward](#timeouts-must-shrink-inward)
- [Detection timeouts](#detection-timeouts)
- [Sources](#sources)

## Timeouts must shrink inward

- Each layer's timeout should be longer than the total time of the layer below it, including its [retries](./retries.md).
- Assume the client waits 2 seconds but the proxy waits 5 seconds for the server.
- After 2 seconds the client gives up and perhaps retries. 
- The proxy keeps waiting, and the server keeps working, on a request nobody will read. 
- Under load, that wasted work fills the servers. 
- The outermost timeout should be the longest, and each inner layer should be shorter.

## Detection timeouts

- [Failure Detection](./failure-detection.md#the-timeout-trade-off): how long to wait before calling a node dead.
- [Leader Election](./leader-election.md#the-timeout-is-the-outage): how the timeout sets the length of a failover.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/proxies.md
