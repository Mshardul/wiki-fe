---
role: reference
created: 2026-12-31
last_updated: 2027-01-01
status: active
---

# Visualizer decisions

## Caching strategies
- Every operation token is valid under every strategy, so one sequence runs through all of them.

## Rate limiting
- One view per algorithm; a single chart for all five was rejected because each has a different structure.
- Pace is a whole number of ticks per request, so token and queue counts stay whole.
- Sliding counter weights by whole ticks, not the article's continuous formula, so the highlighted cells and the formula agree.

## Data partitioning
- Every scheme gives the same step count for one input, so switching scheme keeps the step. A test enforces it.
- Key hash is `(37k + 11) mod 100`: no two keys share a position, and it can be checked by hand.
- Ring positions are a fixed table, chosen to keep node shares even.
- A removed node's letter is never reused, so it can't come back at its old position.
- Editing events never changes the starting node count.
- Keys waiting for a re-check are faded and don't count toward the cap.
- Lanes were rejected for bins: lanes mean actors exchanging messages.

## Python GIL
- A timeline shape was rejected: it lost the lock-holder row, arrows, timer bars and counter.
- Students lost the thread when steps jumped, which led to the "no jumps" rule.

## Sorting and heap
- Bars were chosen over number cells.
- The heap's tree and array are one picture.
