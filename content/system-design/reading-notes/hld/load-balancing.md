# Load Balancing

> Spread incoming traffic across multiple servers so no single one is overwhelmed, and so the system stays available when a server fails.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
- [How it works](#how-it-works)
    - [Example](#example)
- [Advanced Background Features](#advanced-background-features)
    - [Active Server Health Checks](#active-server-health-checks)
    - [SSL Termination](#ssl-termination)
    - [Session Persistence](#session-persistence)
    - [Ensuring High System Availability](#ensuring-high-system-availability)
- [Numbers](#numbers)
    - [Example: Server Planning (number and capacity)](#example-server-planning-number-and-capacity)
    - [Example: Health Checks](#example-health-checks)
- [Failure Modes](#failure-modes)
    - [Cascading removal](#cascading-removal)
- [Sources](#sources)

## What is it

- **Load Balancer** is a dedicated software component or a specialized physical network device, that sits in front of a pool of Backend servers.
- It acts as a single point of entry that distributes all incoming network traffic among the servers in the pool.
    - traffic distribution is done based on configured Mathematical Rules, called [Load Balancing Algorithms](./load-balancing-algorithms.md)
- Primary job of this gateway is to act as a [Reverse Proxy](./reverse-proxy.md) for the entire app.
- user simply interacts with one single public internet address.
    - central gateway handles all complex routing logic behind the scenes.
- It improves
  - **Scalability:** add more servers behind it.
  - **Availability:** routes around unhealthy servers.
  - **Security**: due to the architectural separation.
- can work at 2 layers (see [Types of Load Balancers](./load-balancer-types.md))
  - Transport Layer (L4): sees only IP Addresses and Ports.
  - Application Layer (L7): reads HTTP Attributes (eg. paths, headers)
- does 2 jobs at once
  - chooses a server for each request
  - decides which server may receive requests at all, using [health checks](#active-server-health-checks)

## When to use it

- any service that runs on more than 1 instance.
- when you need Horizontal Scaling and zero-downtime deploys
- when you want health checks to remove failed instances automatically.

## How it works

- Load Balancer receives every single client request and decides which Backend Server should process it.
- For routing decision, Load Balancer relies on specific Mathematical rules.
  - Set of such rules are called [Load Balancing Algorithms](./load-balancing-algorithms.md)
- Load Balancer maintains a list of all available Backend Servers in its memory.
  - This list of active machines is called a "Server Pool" or "Cluster"
- Load Balancer sends traffic only to servers that pass its [Active Server Health Checks](#active-server-health-checks).
- Load Balancer reads the request data and inspects its own internal configuration settings.
- It then runs the chosen Load Balancing Algo to select best server.
  - Request is forwarded to the server over an internal network connection.
- Backend Server processes data and sends responses back to Load Balancer.
- Finally, Load Balancer returns the response to original client device.

### Example

- a Web Browser requests data from a specific website domain.
- DNS translates that text domain into public network address of Load Balancer
- Web Browser initiates a secure internet connection directly with Load Balancer.
- Central Gateway accepts this secure connection and reads incoming network packets.
- It consults its internal configuration rules and evaluates its current list of available Backend Servers.
- Gateway selects one server (eg. ServerA) to handle the task.
- Gateway opens a second private network connection to ServerA, and forwards incoming user data over this highly secure internal connection.
- ServerA receives data, processes it, and computes response.
- ServerA sends this response over the private network.
- Load Balancer forwards that response back through the original connection to the Browser.

> Backend Server never communicates directly with public internet at any point.

## Advanced Background Features

### Active Server Health Checks

> A Health Check is a continuous diagnostic test performed over internal network.

#### Why it is important

- One of the most important supporting mechanisms to execute routing decisions safely.
- Load Balancer must know if a server is actually alive before sending data.
- Hardware failures are an unavoidable reality
  - network cables degrade, power supplies fail, Operating Systems crash unexpectedly.
- to prevent routing traffic to a dead server, Load Balancer performs continuous active health checks.

#### Behind the scenes

- Load Balancer acts as a monitoring agent.
- Every few seconds, it sends specific tiny automated network command/request to every server in the pool.
- this command specifically asks servers for a status update, and waits for a successful confirmation code from each server.
- if server is healthy, it replies with a standard network success code. 
    - The Gateway marks it as "healthy".
- if server fails to reply within a designated time limit.
    - Load Balancer instantly registers this timeout and marks the server as "unhealthy".
    - forcefully modifies its internal memory and removes dead server from the active routing pool.
    - immediately stops forwarding any new user traffic to that broken machine.
    - reroutes all incoming traffic to remaining healthy servers automatically.
    - continues sending automated health checks to the broken server in the background to see if it eventually recovers.
- once broken server is repaired, it begins replying to the health checks again
    - Load Balancer detects successful replies and automatically reinserts machine back into the active pool.

### SSL Termination

- Secure internet connection require all network traffic to be heavily encrypted.
    - Decrypting requires a massive amount of Mathematical processing power.
- SSL Termination is an advanced feature where the central gateway handles all the decryption work itself.
- it receives the encrypted network traffic from the public internet and safely unlocks it.
- it then sends the unencrypted plain text data to Backend servers over a highly secure private internal network.
- this process centralizes security management for the app architecture.

> Backend servers can dedicate all their processing power strictly to running the main app code.

### Session Persistence

#### What is the issue

- routing gateways usually treat every single incoming request as a complete isolated event
- this creates a severe problem for apps holding temporary state data.

#### How it works

- Session Persistence solves this temporary data state issue efficiently.
- Load Balancer creates a specialized browser tracking token during the first user visit.
- Every time the user sends a brand new request, gateway reads this exact token.
- Unique tokens tells the Gateway exactly which internal server handled the original user request.
- Gateway then overrides its standard routing algos completely.
- New request is sent directly back to that specific original server.
- This guarantees that temporary session data remains intact across multiple digital interactions.

### Ensuring High System Availability

#### What is the issue

- As all network traffic flows through one gateway, the central gateway itself becomes a highly dangerous single point of failure.

#### How it works

- To prevent this, gateways are deployed in Active-Passive configuration.
- Set up 2 completely identical gateways at the exact same time.
    - Primary active unit handles all incoming internet traffic constantly.
    - Secondary unit constantly monitor the active unit using a direct [heartbeat](./heartbeat.md) network connection.
- If primary gateway loses power, continuous heartbeat signal stops immediately.
- Secondary Gateway detects this sudden silence instantly.
    - It automatically takes over the primary network address and begins routing the internet traffic.
- The pair can also run active-active; use DNS or a floating IP to fail over.

## Numbers

> plan for the server you will lose.
> A pool is not sized for normal traffic. It is sized for "Normal traffic minus 1" server

### Example: Server Planning (number and capacity)

- Assume 8,000 requests/second, and
- servers that each handle 2,500 requests/second at full capacity

| number of servers | load per server (all healthy) | load per server (one failed) |
| --- | --- | --- |
| 4 | 2,000 (80%) | 2,667 (107%) |
| 5 | 1,600 (80%) | 2,000 (80%) |
| 6 | 1,333 (53%) | 1,600 (64%) |

- 4 servers look comfortable at 80%, but they are not.
- The first failure pushes the other 3 past their limit.
- The rule is simple: with N servers, keep each one below $\frac{N-1}{N}$ of its capacity.
- Similarly, plan accordingly for multiple availability zones.

### Example: Health Checks

- Assume Load Balancer checks every 10 seconds and marks a server unhealthy after 3 failed checks.
- A server that dies can keep receiving traffic for up to ~30 seconds.
- With 4 servers at 8,000 requests/second, that is ~2000 failing requests/second for 30 seconds.

#### Analysis

- shorter interval detects failure faster, but they can also remove a server after one slow response.
- Passive checks help here
    - Load Balancer watches real responses and ejects a server that returns many errors.

## Failure Modes

### Cascading removal

- The health checker makes it worse.
- It treats slow servers as dead servers and removes capacity exactly when capacity is short.

#### Flow: 4 servers at 80%

```mermaid
flowchart TD
    a[4 servers at 80%] --> b[Server #1 fails]
    b --> c[3 servers at 107%]
    c --> d[responses slow down, \n health checks time out]
    d --> e[Load Balancer removes Server #2]
    e --> f[2 servers at 160%]
    f --> g[All servers removed]
    g --> h[Full Outage]
```

#### Standard Defenses

- **Headroom:** size for `N-1`
- **Load Shedding:** an overloaded server rejects some requests quickly instead of serving all of them slowly.
    - a fast rejection keeps its health check passing
- **Limit Ejection:** never let health checks remove more than a set share of the pool.
    - some proxies (eg. Envoy) have a **panic threshold**. When too few servers look healthy, they send traffic to all of them.
- **Slow start:** ramp traffic to a recovered server gradually.
    - so it doesn't fail again while its Caches are cold.

---

## Sources

- https://www.designgurus.io/blog/load-balancing-algorithms-guide
