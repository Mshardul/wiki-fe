# Message Queue

> Put a buffer between producers and consumers so work can be processed asynchronously and the two sides scale independently.

## Table of Contents

- [What is it](#what-is-it)
- [When to use it](#when-to-use-it)
    - [When not to use it](#when-not-to-use-it)
- [How it works](#how-it-works)
    - [Acknowledge after the work](#acknowledge-after-the-work)
- [Delivery guarantees](#delivery-guarantees)
- [v/s Publish-Subscribe](#vs-publish-subscribe)
- [Numbers](#numbers)
- [Failure Modes](#failure-modes)
    - [The slow consumer that duplicates work](#the-slow-consumer-that-duplicates-work)
    - [Poison Message](#poison-message)
- [Trade-offs](#trade-offs)
    - [Pros](#pros)
    - [Cons](#cons)
- [Sources](#sources)

## What is it

- A **message queue** (or **broker**) accepts messages from producers and delivers them to consumers later. 
- It decouples the two sides: 
    - **producers** do not wait for **consumers**, and 
    - a burst of work is absorbed by the queue instead of overwhelming downstream services.

```mermaid
flowchart LR
    P1[Producer]
    Q[Message Queue]
    P2[Producer]
    C1[Consumer]
    C2[Consumer]
    P1 ---> Q
    P2 ---> Q
    Q ---> C1
    Q ---> C2
```

## When to use it

- Slow or spiky work that should not block the request path (sending email, encoding video, generating thumbnails).
- Smoothing traffic bursts (the queue absorbs the spike, consumers drain it at a steady rate).
- Fan-out, where one event triggers many independent actions.
- Decoupling services so they can fail and scale independently.

### When not to use it

- Do not use it when the caller needs the result to continue. 
    - eg. If checkout must know whether the card was charged before it shows the next page, a queue only adds a hop and a polling loop.

## How it works

### Acknowledge after the work

- A consumer receives a message, does the work, and then sends an acknowledgment (an "ack") to tell the broker it may forget the message.
- If no ack arrives in time, the broker assumes the consumer died and delivers the message again.

#### Real-World Examples

- In SQS this window is the visibility timeout, and its default is 30 seconds. 
    - While the timeout runs, other consumers cannot see the message. When it ends without a delete, the message becomes visible again. 
- Kafka works differently, because the consumer commits its offset instead, but the effect is the same
    - work done after the last commit is done again after a crash.
- This is why "at least once" is the normal guarantee for almost every broker in production.

## Delivery guarantees

- A queue can promise at most once, at least once or exactly once; at least once with idempotent consumers is the common default.
- See [Delivery Guarantees](./delivery-guarantees.md).

## v/s Publish-Subscribe

- Queue (work distribution)
    - each message is processed by one consumer. Good for task processing.
    - A classic queue (RabbitMQ, SQS) deletes a message once a consumer acknowledges it. 
- Publish-subscribe (fan-out)
    - each message goes to all subscribers. Good for broadcasting events.
    - A log (Kafka) keeps every message for a retention period, and 
    - each consumer group tracks its own position, called an offset. 
    - A log lets a new consumer replay history, while a queue cannot, because the messages are already gone.

## Numbers

> a queue turns overload into delay

- A queue does not add capacity. 
- It stores the excess, and the excess becomes waiting time. 
- So the useful numbers are the arrival rate, the drain rate, and the backlog between them.

#### Example

- Consumers can process 3,000 messages per second in total. 
- A sale pushes arrivals to 5,000 per second for 10 minutes.

| Step | Arithmetic | Result |
| --- | --- | --- |
| Backlog growth | $5,000 - 3,000$ | $2,000\ per\ sec$ |
| Backlog after the spike | $2,000 \times 600$ | $1.2 Million$ messages |
| Wait for the newest message | $1.2 Million / 3,000$ | $400 secs$ |
| Time to clear, arrivals $1,000 per sec$ | $1.2 Million / 2,000$ | $600 secs$ |

- Three conclusions follow.
    - the queue protected the downstream service, but users waited almost seven minutes for their emails. 
        - Ask whether that delay is acceptable for this kind of work.
    - the retention period must be longer than the worst backlog, or messages expire unread.
    - if the average arrival rate stays above the drain rate, the backlog never clears. 
        - No queue size fixes that, so you must add consumers or slow the producers, which is backpressure.
- **Queue depth** and the **age of the oldest message** are therefore the two metrics to alert on. 
    - Depth tells you how much work is waiting, and
    - age tells you how late that work already is.

## Failure Modes

### The slow consumer that duplicates work

- The visibility timeout causes a quiet failure.
- A consumer that is slow, not dead, loses its claim on the message, and a second consumer starts the same job
    - The customer gets two emails, or is charged twice. 

#### Fix

- The fixes are to 
    - set the timeout well above the slowest normal job,
    - extend it while long work is running, and
    - make the consumer idempotent so a second run changes nothing.

### Poison Message

- **Poison Message**: a message that crashes the consumer every time. 
- It is redelivered without end and delays other work. 

#### Fix

- The fix is a retry limit and a dead letter queue (DLQ)

## Trade-offs

### Pros

- Producers stay fast during downstream slowness
- Bursts are absorbed instead of dropped
- Services fail and scale independently
- Easy fan-out to new consumers

### Cons

- Results arrive later, so the caller cannot use them
- Duplicates are normal and consumers must handle them
- One more system to run, monitor, and size
- Ordering is limited and debugging spans services

---

## Sources

- https://github.com/design-gurus/grokking-system-design/blob/main/patterns/message-queues.md