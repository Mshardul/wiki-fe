# Real Time Updates Strategies

> Ways for a server to deliver updates to a client the moment they happen.

## Table of Contents

- [What is it](#what-is-it)
- [Technique](#technique)
    - [Short polling](#short-polling)
    - [Long polling](#long-polling)
    - [Server-Sent Events (SSE)](#server-sent-events-sse)
    - [WebSockets](#websockets)
- [Question to ask](#question-to-ask)
- [Comparison Table](#comparison-table)
- [Numbers](#numbers)
- [Failure Modes](#failure-modes)
    - [The Reconnect Storm](#the-reconnect-storm)
- [Sources](#sources)

## What is it

- Plain HTTP is request-response: the server cannot start a conversation.
- Chat apps, live feeds, notifications, and collaborative editors all need the server to deliver updates the moment they happen.
- These techniques close that gap.
- Each one keeps something open between client and server, either a waiting request or a long-lived connection, so the server has a way to reach the client.

## Technique

### Short polling

- Client asks "anything new?" every N seconds
- Client pull
- Rarely the best solution
- simple but wasteful

### Long polling

- Client asks; server holds the request open until there is data, then the client immediately re-asks
- Server push (simulated)
- best for Modest update rates,
- maximum compatibility
- Works through almost any proxy.
- A new request per update
- Higher latency between updates.

### Server-Sent Events (SSE)

- One long-lived HTTP connection; server streams events down it
- direction: Server to client only
- eg. Feeds, notifications, live scores, LLM token streaming
- The browser's `EventSource` reconnects by itself, and it sends the `Last-Event-ID` header so the server can resume from the last event the client saw.
- concurrent connections limit
    - HTTP/1.1: browsers allow only about six connections per domain.
    - HTTP/2 carries many streams on one connection, usually 100+.
- Plain HTTP
- Built-in reconnect and resume.
- Server-to-client only.
- Text only.

### WebSockets

- HTTP connection upgraded to a persistent, full-duplex TCP channel
- Full duplex.
- eg. Chat, multiplayer games, collaborative editing, trading
- Reconnection, Resume, and Routing are your code.
- Low overhead per message

## Question to ask

- Updates flow one way (server to client)?
    - SSE is simpler than WebSockets
- Client also sends frequent messages (chat, games, cursors)?
    - WebSockets.
- Infrequent updates, or strict corporate proxies in the way?
    - Long polling still works everywhere.

#### How to choose

- Which direction do messages travel?
    - [Server to Client only]: How often?
        - [a continuous Stream]: SSE
        - [every N secs]: Plain Polling
    - [both ways, constantly]: Web Sockets
    - [Fallback]: Long Polling

## Comparison Table

| Dimension | Long polling | SSE | WebSockets |
| --- | --- | --- | --- |
| Direction | Server to client, simulated | Server to client stream | Both directions |
| Transport | Repeated HTTP requests, each held until data | One long-lived HTTP response | Own protocol, after an HTTP upgrade handshake |
| Message format | Anything HTTP can carry | UTF-8 text events only | Text and binary frames |
| Reconnection | Built into the request loop | Automatic, resumes via Last-Event-ID | Yours to build, including resume |
| Strict proxies and firewalls | Works everywhere | Good (it is plain HTTP) | Occasionally blocked; use wss and a fallback |
| Cost per message | A full HTTP request | Cheap once connected | Cheapest once connected |
| Browser API | fetch / XHR | EventSource | WebSocket |
| Classic gotcha | Latency gap and duplicate handling between polls | Six-connection limit per domain on HTTP/1.1 (HTTP/2 fixes it) | Load balancer idle timeouts kill quiet connections; heartbeats are on you |

## Numbers

> Think in open connections, not requests per second

- A normal API server is sized by requests per second. 
- A real-time server is sized by how many connections are open at the same time.
    - because each one holds memory and a socket even when it is silent.

#### Numbers

- Number of active concurrent users: $1M$
- Number of connections: $1M users * 1 connection per user$ = $1M$
- Connection per gateway node = $50,000$
- Gateway nodes required = $1M connections / 50,000 connections per node$ = $20$ + some headroom for failure
- Memory per connection = $20KB$
- Memory per node = $50,000 connections per node * 20 KB per connection$  = $1GB$
- Heartbeat per connection = $1 per 30 seconds$
- Heartbeat messages per connection = $1M connections / 30 seconds$ = $33,333 messages per second$

## Failure Modes

### The Reconnect Storm

- When a gateway node restarts, every client it held tries to reconnect at the same moment.
- Each reconnect is expensive. 
    - It needs a TLS handshake, an auth check, a new subscription, and a query for missed messages. 
- Fifty thousand of those in one second can overload the surviving nodes, which then drop their own clients, and the storm grows. 


#### The fixes

- **[Jittered backoff](./retries.md):** each client waits a random delay before reconnecting, and waits longer after each failure.
- **Drain slowly on deploy:** close connections on a node a few at a time, not all at once.
- **Make catch-up cheap:** resume from a last-seen event ID instead of reloading full state.

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/long-polling-websockets-sse.md
- https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/websockets-vs-sse-vs-long-polling.md
