# Content Delivery Network (CDN)

> A network of caching servers that serves content from a location close to the user.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
    - [What to put on a CDN](#what-to-put-on-a-cdn)
- [How it works](#how-it-works)
- [4 parts of CDN Architecture](#4-parts-of-cdn-architecture)
    - [Points of Presence (PoP)](#points-of-presence-pop)
    - [Edge servers](#edge-servers)
    - [Routing Layer](#routing-layer)
    - [Caching Layer](#caching-layer)
- [Key Terminologies](#key-terminologies)
    - [Cache Warming](#cache-warming)
    - [Content Invalidation](#content-invalidation)
    - [Cache Purging](#cache-purging)
- [How content gets there](#how-content-gets-there)
    - [Pull (origin pull)](#pull-origin-pull)
    - [Push](#push)
- [Cache control](#cache-control)
- [CDN Network Topologies](#cdn-network-topologies)
- [Numbers](#numbers)
    - [Count Round Trips](#count-round-trips)
    - [Sizing the origin: think in offload](#sizing-the-origin-think-in-offload)
- [Failure Modes](#failure-modes)
    - [The purge that floods the origin](#the-purge-that-floods-the-origin)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
- [Sources](#sources)

## What is it

- A CDN (short for Content Delivery network) is
  - a globally distributed set of caching servers.
  - grouped into edge locations, often called **Points of Presence** (**PoPs**)
  - strategically located across various geographical locations
  - that serve copies of your content
    - eg. images, videos, and other static assets
  - from whichever location is closest to the user.
- Primary purpose of a CDN is to
  - reduce latency, and
  - improve the overall performance of the web app
    - by serving content from the server nearest to the user.
  - improve reliability, availability, and security of the web app.
- When a user requests content, a nearby edge serves it instead of your origin server far away.
- This reduces latency, absorbs traffic spikes, and lowers load and bandwidth costs on the origin.

```mermaid
flowchart LR
    UU[User US]
    UE[User EU]
    UA[User Asia]
    EU[Edge US]
    EE[Edge EU]
    EA[Edge Asia]
    OR[Origin]
    UU ---> EU
    UE ---> EE
    UA ---> EA
    EU ---> |Cache miss| OR
    EE ---> |Cache miss| OR
    EA ---> |Cache miss| OR
```

- A CDN edge is a caching [reverse proxy](./reverse-proxy.md), so everything on [caching](./caching.md) applies here.
- The differences are scale and distance.

## When to use it

- **Users are spread across regions**, far from the origin.
- **Large or popular static files**
  - images, video, CSS, JavaScript, fonts, downloads.
- **Traffic that spikes**, where the origin cannot grow fast enough.
  - such as a launch or a viral page
- Some **protection against attacks**
  - because the edge absorbs traffic before it reaches you.

### What to put on a CDN

- **Static assets** (including video split into small segment files), which cache like any other file.
- Cacheable API responses and HTML where appropriate.
- Increasingly, dynamic content via edge compute
  - though that is more advanced.

## How it works

- A user requests content from a web app.
- The request is routed to the nearest CDN server (aka [Edge Servers](#edge-servers))
  - based on factors such as Network Latency and Server Load.
- The Edge Server then checks if the requested content is already cached.
  - If it is, The content is served directly from the cache.
  - Otherwise, the Edge Server fetches the content from the origin server, caches it, and serves it to the user.
- Subsequent requests for the same content then can be served from the cache.
- This reduces latency and offloading traffic from the origin server.

## 4 parts of CDN Architecture

- [Points of Presence (PoP)](#points-of-presence-pop)
- [Edge servers](#edge-servers)
- [Routing Layer](#routing-layer)
- [Caching Layer](#caching-layer)

### Points of Presence (PoP)

- is a physical location
  - containing a group of [Edge Servers](#edge-servers) within the CDN's distributed network.
- are strategically situated across various geographical regions
  - to minimize the Latency experienced by users when requesting content.
- Typically consists of multiple edge servers.
  - to provide Redundancy, Fault Tolerance, and Load Balancing.
- Typically in data centers distributed across various geographical locations.

### Edge servers

- is a CDN Server located at a [PoP](#points-of-presence-pop).
- responsible for Caching and delivering content to end-users.
- store cached copies of the content
- This reduces the need to fetch data from the origin server.

### Routing Layer

- is the process of directing user requests to the most suitable edge server.
- Routing decisions are typically based on factors
  - such as Network Latency, Server Load, and the user’s Geographical location.
- Various techniques can be employed to determine the optimal edge server for handling a request, including:
  - **Anycast Routing**: multiple edge servers share a single IP address, see [Anycast](./anycast.md).
  - **DNS-based Routing**: when a user requests content, the CDN’s DNS server responds with the IP address of the most suitable edge server.
    - can take into account factors such as geographical proximity and server load to select the best edge server for handling the request.
  - **GeoIP-based Routing**: the user’s geographical location is determined based on their IP address.
    - The request is then directed to the nearest edge server in terms of geographical distance, which often corresponds to lower network latency.

### Caching Layer

- decides what is stored and for how long.

## Key Terminologies

### Cache Warming

- Preloading content into the edge cache before users ask for it: see [Cold Cache](./caching.md#cold-cache).

### Content Invalidation

- Removing or updating cached content when the original changes.
- See [Cache Invalidation](./cache-invalidation.md).

### Cache Purging

- Forcibly removing content from the edge server's cache: see [Purge](./cache-invalidation.md#purge).

## How content gets there

### Pull (origin pull)

- the CDN fetches from your origin on the first request for a path, then caches it.
- Simple to operate.

### Push

- upload content to the CDN ahead of time.
- More control
- more work
- good for large or predictable assets.

## Cache control

- You control freshness with **HTTP headers** (`Cache-Control`, `ETag`, `TTLs`).
- For updates, use [Cache Invalidation](./cache-invalidation.md) or **Content Versioning** (for example a hash in the filename)
  - so users get the new version without serving stale content.
- **Versioned URLs** are the better default.
  - A file named `app.3f9a1c.js` never changes, so it can carry a TTL of a year.
  - A new release simply uses a new name, and nothing needs to be purged.
- [Cache Invalidation](./cache-invalidation.md) is for the files whose names cannot change,
  - such as the HTML page that points to the versioned assets.
  - Keep that page on a short TTL.

## CDN Network Topologies

more on [CDN Network Topologies](./cdn-network-topologies.md)

## Numbers

### Count Round Trips

#### Pre-request Round Trips

- A new HTTPS connection needs one round trip for the TCP handshake and at least one for TLS.
- The request itself then takes one more.
- That is three round trips before the first byte arrives.

#### Working Example

- Assume a user in Europe and an origin in the United States,
  - with a cross-continent round trip of about $150ms$.
- Assume a nearby edge at about $20ms$.


| Path                           | Round trips                | Time to first byte (ms) |
| -------------------------------- | ---------------------------- | ------------------------- |
| User to distant origin         | $3 x 150ms$                | $450ms$                 |
| User to nearby edge, cache hit | $3 x 20ms$                 | $60ms$                  |
| Edge miss                      | $(3 x 20ms) + (1 x 150ms)$ | $210ms$                 |

- Even a miss is faster through the edge, because the edge keeps connections to the origin open.
- The handshakes happen over the short path, and only the request crosses the ocean.

### Sizing the origin: think in offload

- The origin only sees the misses, so the origin is sized for the miss rate.

#### Working Example

- Assume 50,000 requests per second for assets:


| Edge hit ratio | Requests reaching the origin (per sec) |
| ---------------- | ---------------------------------------- |
| $90\%$         | 5,000                                  |
| $98\%$         | 1,000                                  |
| $99.5\%$       | 250                                    |

- When a new file is published, every edge that receives a request for it fetches it from the origin separately.
- With 200 edges, one new file can cause 200 origin fetches.
- A shield tier, also called **Tiered Caching**, puts one regional cache layer between the edges and the origin.
- The edges miss to the shield, and only the shield misses to the origin.

## Failure Modes

### The purge that floods the origin

- A global purge, or a misconfigured cache rule, can empty the edges at once


| Operations         | Hit Ratio | Edge to Origin (req/sec) |
| -------------------- | ----------- | -------------------------- |
| Normal             | $98\%$    | $1,000$                  |
| After global purge | $0\%$     | up to $50,000$           |

- The origin was built for 1,000 request per second, and now receives up to `50x` that.

#### The Fixes

- **Purge by specific path or tag**, not everything.
- Use a **Shield tier** so the edges refill from the shield.
- Let the **CDN coalesce identical misses** into one origin fetch.
- The `stale-while-revalidate` and `stale-if-error` directives let the edge keep servicing an old copy while it refreshes, or while the origin is down.

## Trade-offs

### Pros

- **Reduced Latency** by serving content from geographically distributed edge servers.
  - Faster page load times and improved UX.
- **Improved Performance**: CDNs can offload static content delivery from the origin server
  - freeing up resources for dynamic content generation and reducing server load.
- **Enhanced reliability and availability**: with multiple edge servers in different locations.
- **Scalability**: by handling sudden traffic spikes and large volumes of concurrent requests.
  - making it easier to scale web apps to handle growing traffic demands.
- **Security**: Many CDNs offer additional security features
  - such as DDoS protection, Web Application Firewalls (WAF), SSL/TLS termination at the edge.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/cdn.md
- https://www.designgurus.io/blog/content-delivery-network-cdn-system-design-basics
