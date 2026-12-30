# Types of Load Balancers

> Spread traffic by network address or by what each request actually asks for 

## Table of Contents

- [What is it](#what-is-it)
- [Type Groups](#type-groups)
- [How to choose](#how-to-choose)
    - [One Question shortcut](#one-question-shortcut)
- [Types in Detail](#types-in-detail)
    - [Hardware Load Balancer](#hardware-load-balancer)
    - [Software Load Balancer](#software-load-balancer)
    - [Cloud-based Load Balancer](#cloud-based-load-balancer)
    - [DNS Load Balancer](#dns-load-balancer)
    - [Global Server Load Balancer](#global-server-load-balancer)
    - [Transport Layer (L4) Load Balancer](#transport-layer-l4-load-balancer)
    - [Application Layer (L7) Load Balancer](#application-layer-l7-load-balancer)
    - [Anycast](#anycast)
    - [Hybrid Load Balancing](#hybrid-load-balancing)
- [Sources](#sources)

## What is it

- A [Load Balancer](./load-balancing.md) spreads traffic over many servers.
- [Layer 4 (the Transport Layer) Load Balancer](#transport-layer-l4-load-balancer) forwards packets by IP Address and port
- [Layer 7 (the Application Layer) Load Balancer](#application-layer-l7-load-balancer) reads the HTTP request so it can route on the path, a header, or a cookie.

## Type Groups

- these types answer 3 separate Questions
- "how is it built?"
    - [Hardware Load Balancer](#hardware-load-balancer)
    - [Software Load Balancer](#software-load-balancer)
    - [Cloud-based Load Balancer](#cloud-based-load-balancer)
- "how far does it reach?"
    - [DNS Load Balancer](#dns-load-balancer)
    - [Global Server Load Balancer](#global-server-load-balancer)
- "what does it read?"
    - [Transport Layer (L4)](#transport-layer-l4-load-balancer)
    - [Application Layer (L7)](#application-layer-l7-load-balancer)

## How to choose

```mermaid
flowchart TD
    A{read the request to decide} 
    B[L7: path, header, cookie routing]
    C[End TLS. Check a real health URL]
    D{pick a region before connecting}
    E[DNS or Anycast. Pick the region]
    F[L4: Fast TCP/UDP forwarding]
    G[TLS Passthrough. Stick by Source IP]
    A ---> |YES| B
    B ---> C
    A ---> |NO| D
    D ---> |YES| E
    D ---> F
    E ---> F
    F ---> G
```

### One Question shortcut

- Do we need to read the request to decide where it goes?
    - Yes --> L7
        - path routing, cookie, stickiness, per-request retries need to read content
    - No ---> L4
        - any healthy server will do, so move the packets and stop there
- the real question is "which region?" --> DNS/Anycast first
    - L4/L7 inside.

## Types in Detail

### Hardware Load Balancer

#### What is it

- physical devices designed specifically for load balancing tasks
- uses specialized hardware components to efficiently distribute network traffic. eg. Application

#### Pros

- high performance and throughput, as they are optimized for tasks.
- often includes built-in features for network security, monitoring, and management.
- can handle large volumes of traffic and multiple protocols.

#### Cons

- can be expensive, especially for high-performance models
- may require specialized knowledge to configure and maintain.
- **limited scalability:** additional capacity may require purchasing additional hardware.

### Software Load Balancer

#### What is it

- are apps that run on general-purpose servers or VMs.

#### Pros

- generally more affordable than hardware.
- **easily scalable:** add more resources or upgrade underlying hardware
- **provides flexibility:** can be deployed on variety of platforms and environments.

#### Cons

- may have lower performance as compared to hardware
- can consume resources on host system.
- may require ongoing software updates and maintenance.

### Cloud-based Load Balancer

#### What is it

- provided as a service by cloud providers.
- Load Balancer capabilities are offered as part of their infrastructure, allowing users to easily distribute traffic among resources within the cloud environment.

#### Pros

- **highly scalable:** can easily accommodate changes in traffic and resource demands.
- cloud provider takes care of maintenance, updates, security.
- **can be cost-effective:** users only pay for resources they use

#### Cons

- reliance on cloud provider for performance, reliability, security.
- may have less control over configuration/customization as compared to self-managed solution.
- potential vendor lock-in.

### DNS Load Balancer

#### What is it

- relies on the DNS infrastructure to distribute incoming traffic.
- works by resolving a domain name to multiple IP Addresses
    - effectively directing clients to different servers based on various policies.

#### Pros

- relatively simple to implement: doesn't require special hardware/software
- provides basic Load Balancing and failover capabilities.
- can distribute traffic across geographically distributed servers.

#### Cons

- limited to DNS resolution time.
- can be slow to update as compared to other techniques.
- no consideration for server health, response time, resource utilization.
- may not be suitable for apps requiring session persistence or fine-grained load distribution.

#### Right when

- for sending each user to the nearest region, and for taking a whole region out of service

#### Wrong when

- as fast failover
    - client caches the answer, and some ignore a short TTL.

### Global Server Load Balancer

#### What is it

- used to distribute traffic across geographically dispersed data centers.
- combines DNS Load Balancing with health checks and other advanced features.

#### Pros

- provides Load Balancing and failover capabilities across multiple data centers or geographical locations.
- directs users to closest or best-performing data centers.
- supports advanced features such as server health checks, session persistence, custom routing policies.

#### Cons

- more complex to set up and manage than other techniques.
- may require specialized hardware/software.
- can be subject to the limitations of DNS.
    - including slow updates and caching issues.

### Transport Layer (L4) Load Balancer

#### What is it

- operates at the Transport Layer (4th layer) of the OSI Model.
- distributes incoming traffic based on information from TCP/UDP headers.
    - eg. Source/Destination IP Address and Ports.

#### Pros

- **fast:** decision based on limited information from the Transport Layer.
- can handle a wide variety of protocols and traffic types.
- relatively simple to implement and manage.

#### Example

- An online gaming platform uses L4 Load Balancer to distribute game server traffic based on IP Addresses and port numbers.
    - ensures that players are evenly distributed among available game servers for smooth gameplay.

#### Right when

- every server can serve every request
    - no decision to make, so do the cheap thing
- you need many connections and the lowest added delay
    - L4 never decrypts, never parses HTTP, never buffers a body.
- for non-HTTP protocols, and for end-to-end TLS
    - with passthrough, client and server hold encrypted session

#### Wrong when

- a TCP connect is your only health signal.
    - app can return 500 for every request while port still accepts connection.
    - most L4 Load Balancers can run an HTTP probe out of band, so configure one.
- stickiness at L4 is also coarse
    - it hashes source IP, so all users behind one office address land together.

### Application Layer (L7) Load Balancer

#### What is it

- operates at the Application Layer (7th Layer) of the OSI Model.
- takes application-specific information into account.
    - eg. HTTP Headers, Cookies, URL Paths

#### Pros

- provides more intelligent and fine-grained load balancing
    - as it considers application-level information
- can support advanced features
    - eg. session persistence, content-based routing, SSL offloading.

#### Example

- A webapp with multiple microservices uses L7 Load Balancer to route incoming API request based on the URL Path.
    - ensuring that each microservice receives only the request it is responsible for handling.

#### Right when

- the destination depends on the context.
    - eg. send `/api/*` to the API pool and `/images/*` to the image pool
- you want a canary release
    - eg. send `5%` of requests to the new version
    - eg. route by a header set by the client.
- stickiness must follow the user, not the address
    - eg. Load Balancer sets its own cookie, so it tells users apart behind one office IP.

#### Wrong when

- traffic is not HTTP.
    - eg. a raw Database connection or a game over UDP gives an HTTP balancer nothing to parse.
- traffic must stay encrypted between client and server
    - to read a request, the Load Balancer must decrypt it first.

### Anycast

- One address is announced from many locations, and the network delivers to the closest one.
- See [Anycast](./anycast.md).

### Hybrid Load Balancing

- combines the features and capabilities of multiple techniques
- typically involves a mix of hardware, software, cloud-based solution.

#### Example

- A large-scale online streaming platform combines
    - hardware Load Balancer in their data centers for high-performance traffic distribution.
    - cloud-based Load Balancer for scalable content delivery
    - DNS Load Balancer for global traffic management.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/load-balancing.md
- https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/l4-vs-l7-load-balancing.md
- https://www.designgurus.io/blog/complete-load-balancing-guide