# CDN Network Topologies

> The ways a CDN's servers can be connected to each other and to the origin.

## Table of Contents

- [What is it](#what-is-it)
- [Flat Topology](#flat-topology)
- [Hierarchical Topology](#hierarchical-topology)
- [Mesh Topology](#mesh-topology)
- [Hybrid Topology](#hybrid-topology)
- [Sources](#sources)

## What is it

- CDN network topologies describe the structure and organization of the CDN’s distributed network.
- Different topologies can be employed to optimize content delivery based on factors such as performance, reliability, and cost.

## Flat Topology

- all edge servers in the CDN are directly connected to the origin server.
- can be effective for smaller CDNs
- but may not scale well as the network grows.

## Hierarchical Topology

- edge servers are organized into multiple tiers, with each tier being responsible for serving content to the tier below it.
- can improve scalability by distributing the load among multiple levels of servers and reducing the number of direct connections to the origin server.

## Mesh Topology

- edge servers are interconnected,
  - allowing them to share content and load with each other.
- can enhance the redundancy and fault tolerance of the CDN, as well as improve content delivery performance
  - by reducing the need to fetch content from the origin server.

## Hybrid Topology

- combines elements from various topologies to create an optimized CDN architecture tailored to specific needs.
- For example, a CDN could use
  - a hierarchical structure for serving static content, while
  - employing a mesh topology for dynamic content delivery.

---

## Sources

- https://www.designgurus.io/blog/content-delivery-network-cdn-system-design-basics
