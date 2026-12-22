# System Design Heuristic

| Problem | Fix |
| --- | --- |
| Latency + Global | CDN |
| Read + Bottleneck | Cache |
| Write + Spike | Queue |
| Distributed + Transaction | SAGA |
| ACID + Relational | SQL |
| Flexible + Scale | NoSQL |
| SQL + Scale | Shard DB |
| Load + Growth | Scale Out |
| Traffic + Reliability | Load Balancer |
| Core + Failure | Redundancy |
| Durability + Faults | Duplication |
| Requests + Spike | Throttle |
| Load + Spike | Autoscale |
| Realtime + Updates | WebSocket |
| Retry + Safety | Idempotency |

---

## Sources