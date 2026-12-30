# Load Balancing Algorithms

> The rules a load balancer uses to pick a server.

## Table of Contents

- [Static Load Balancing Algorithms](#static-load-balancing-algorithms)
    - [Round Robin Algorithm](#round-robin-algorithm)
    - [Weighted Round Robin Algorithm](#weighted-round-robin-algorithm)
    - [IP Hash Algorithm](#ip-hash-algorithm)
- [Dynamic Load Balancing Algorithms](#dynamic-load-balancing-algorithms)
    - [Least Connection Algorithm](#least-connection-algorithm)
    - [Weighted Least Connection Algorithm](#weighted-least-connection-algorithm)
    - [Least Response Time Algorithm](#least-response-time-algorithm)
- [Power of Two Choices](#power-of-two-choices)
- [Sources](#sources)

## Static Load Balancing Algorithms

- distribute network traffic based on fixed Mathematical rules
- do not monitor the current state, processor load, active connections, etc of the Backend Servers.
- simply follow a rigid Mathematical pattern to route traffic, regardless of real-time server health.
- generally easy to implement and requires very little computational overhead.
- algorithms
  - [Round Robin Algorithm](#round-robin-algorithm)
  - [Weighted Round Robin Algorithm](#weighted-round-robin-algorithm)
  - [IP Hash Algorithm](#ip-hash-algorithm)

### Round Robin Algorithm

> rotate through servers in order

- simplest and most common static routing method.
- distributes incoming requests sequentially across the server pool in a continuous loop.
- best for uniform servers and requests.

#### Working

- The [Load Balancer](./load-balancing.md) maintains a simple integer counter in its memory to track the routing order
- First request to first server in the list, second to second, and so on.
- Once the Load Balancer reaches the end of the server list, it resets the internal counter and starts with first server again.

#### Qualities

- Works well when all Backend Servers have identical Hardware specifications.
- assumes that every server can handle the exact same amount of network traffic
- assumes that every incoming request takes almost the same time to process.
- equitable turns, predictable flows, prevents monopoly.
- a single server might receive several heavy DB request in a row by pure chance

### Weighted Round Robin Algorithm

> Round Robin with capacity weights

- is an advanced variation of the standard sequential approach of [Round Robin Algorithm](#round-robin-algorithm)
  - solves the problem of unequal Hardware within the server pool.
- ensures that powerful servers handle a much larger percentage of the total traffic load.
- best for mixed server sizes

#### Working

- System Administrators manually assign a numerical weight to each server in the configuration file.
- This weight integer represents the total processing capacity of specific machine.

#### Example

- A new server (with high capacity) has a weight of 3, whereas an older server (with low capacity) has a weight of 1.
- [Load Balancer](./load-balancing.md) sends 3 sequential requests to the new server then exactly 1 request to the old server. Then loops back

### IP Hash Algorithm

> map a key to a server consistently.

- routes Network traffic based on the Network address of the incoming client.
- [Load Balancer](./load-balancing.md) reads IP Address from incoming Network packet header.
- A Mathematical function (called Hash function) converts it into a fixed numerical value.
- Load Balancer applies a Mathematical modulo operation of this resulting value against the total number of servers.
  - this dictates which server receives the incoming request.
- guarantees that a specific client IP always routes to same server.
- useful for maintaining "session persistence"
- routing client to a different server, clients loses their active session state.
- best for sticky sessions, cache locality.

## Dynamic Load Balancing Algorithms

- constantly monitor the real time health, active load, performance metrics of every server in the pool.
- Load Balancer uses this live data to make highly optimized and dynamic routing decisions.
- prevent individual servers from becoming overwhelmed by long running background processes.
- algorithms
  - [Least Connection Algorithm](#least-connection-algorithm)
  - [Weighted Least Connection Algorithm](#weighted-least-connection-algorithm)
  - [Least Response Time Algorithm](#least-response-time-algorithm)

### Least Connection Algorithm

> send to the server with fewest active connections.

- monitors the exact number of active connection on every single server.
- best for long-lived or uneven requests

#### Working

- When a client request arrives, it opens a secure network connection with the destination server.
  - This connection remains open while server computes necessary response.
- [Load Balancer](./load-balancing.md) maintains a dynamic DB (mapping each server identifier to an active connection counter) in its active memory.
- When the Load Balancer forwards a request to a server, it increments the server connection by 1.
- When the server finishes processing and closes the connection, Load Balancer decrements the counter by 1.
- When a brand new user request enters the system, Load Balancer scans its internal DB.
- it then identifies the server with the absolute lowest number of active network connection.
- it then immediately routes the new request to that specific machine.

#### When to use it

- ideal for apps where request processing times vary wildly.
- naturally protects servers stuck processing heavy and time-consuming tasks.

### Weighted Least Connection Algorithm

- combines hardware capacity metrics with real time connection tracking.
- Engineers assign numerical capacity weights to the servers.
- When a new request arrives, Load Balancer performs Mathematical calculation.
  - For each server, $\frac{\text{current\_number\_of\_active\_connections}}{\text{server\_weight}}$
- Load Balancer routes increasing traffic to server with lowest ratio.
- Balances real-time workload against physical hardware limits.
- ensures that powerful machine continually receive more network traffic even if their total connection count is higher.

### Least Response Time Algorithm

> favor the fastest-responding server

- looks at both the active network connection and the historical processing speed of each server.
- Load Balancer continuously measures exactly how long it takes for a server to return a data response
  - calculates a rolling Mathematical average of response times over a specific time window.
- best for Latency-sensitive services.

#### vs Least Connection Algorithm

- Standard [Least Connection Algorithm](#least-connection-algorithm) blindly sends traffic to server with least connection count, even if the server is slow.
- Least Response Time Algorithm notices the slow processing speed and actively avoids that machine

#### Properties

- provides most optimal UX in complex and globally-distributed software architecture.
- requires significant compute power on the Load Balancer itself.
- Load Balancer must constantly calculate averages and update internal metrics of hundreds of servers every single millisecond.

## Power of Two Choices

- a useful refinement is the power of 2 choices
- Balancer picks 2 servers at random and sends the request to the less-loaded one.
- comparing just 2 random servers makes the busiest server far less busy than pure random choice.
- also avoids a problem with strict least connection across many balancers
  - where every Balancer sends traffic to the same idle server at the same moment.

---

## Sources

- https://www.designgurus.io/blog/load-balancing-algorithms-guide
