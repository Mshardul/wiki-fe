---
role: plan
created: 2026-12-29
last_updated: 2026-12-29
status: in-progress
---

# Interview Problems: implementation plan

**Goal:** ship the Interview Problems section as approved: entry page, and Question, Solution and Takeaway screens for the three mocked questions, with all 75 problems listed.

**Spec:** [`../specs/2026-12-27-interview-visualizer-design.md`](../specs/2026-12-27-interview-visualizer-design.md). **Visual reference:** `../mockups/interview-visualizer/` (`browse/page.html`, `grid.html`, each question's `page.html`). Where this plan and a mockup differ on looks, the mockup wins.

**Architecture:** pure data and trace logic in `lib/interview/`, React islands in `components/interview/`, two static routes under `app/interview/`, styles in `css/view-interview/`. Picture components know structures (bars, stack, table); question folders own every domain word.

**Stack:** Next.js App Router static export, TypeScript, Vitest, Playwright + pytest.

**Scope:** the other 72 questions are not in this plan, because each needs its mockup approved first. "Adding a question" at the end is the recipe.

## Rules for every task

- Tests are written with the code. They are run once, in the last task.
- No new runtime dependencies. No `console.*`. Comments are one line and only say why.
- CSS uses tokens only, `iv-` class names, and all media queries go in `css/responsive.css`. Nothing may break at 320px.
- `localStorage` and `sessionStorage` are touched only inside `lib/storage/`.
- Every interactive element has a keyboard path and a label.

## Task 1: Catalog of problems and patterns

**Files:** create `lib/interview/types.ts`, `lib/interview/catalog.ts`, `lib/interview/thumbs.ts`, `lib/interview/catalog.test.ts`.

**Port from:** `browse/data.js` (titles, patterns, variants), `browse/thumbs.js` (`THUMBS`, `HINTS`), `pattern-map.md` (URLs).

```ts
export interface Problem { num: number; title: string; url: string; pattern: PatternId; variant: string }
export interface Pattern { id: PatternId; name: string; hint: string; variants: { name: string; problems: number[] }[] }
export const PATTERNS: Pattern[];              // pattern map order
export const PROBLEMS: ReadonlyMap<number, Problem>;
export function inMapOrder(): number[];        // problem numbers, pattern by pattern
```

`PatternId` is a union of the 22 slugs. Thumbnails are checked-in SVG strings keyed by `PatternId`.

**Tests:** 75 problems with distinct numbers; 22 patterns; 44 variants; every problem sits in exactly one variant; every URL equals the one in `pattern-map.md` (read the file in the test); every pattern has a thumbnail and a hint.

## Task 2: Question model, step rules and three traces

**Files:** create `lib/interview/steps.ts` and test; `lib/interview/questions/{daily-temperatures,stock-span,edit-distance}/{content.ts,trace.ts,trace.test.ts}`; `lib/interview/registry.ts` and test. Extend `types.ts`.

**Types:**

```ts
export type Tone = "now" | "wait" | "done" | "idle";
export interface BarsState { kind: "bars"; values: number[]; current: number | null; stack: { id: number; label: string }[]; compare: number | null; answers: (number | null)[]; solved: number[]; incoming: string | null; band: [number, number] | null; leaving: Record<number, string> }
export interface TableState { kind: "table"; rows: string[]; cols: string[]; cells: (number | null)[][]; marks: Record<string, Tone>; choicesTitle: string; choices: { name: string; value: string; win: boolean }[] }
export type ViewState = BarsState | TableState;
export interface Move { caption: string; line: number; state: ViewState }
export interface Step { moves: Move[] }
export interface Round { kind: string; moves: Move[]; repeat?: Move[]; group?: string }
export interface Example { input: string; output: string; text: string; picture: { kind: "bars"; values: number[]; answers: (number | null)[]; pair: [number, number] } | { kind: "words"; words: string[] } }
export interface Question {
  num: number; slug: string; links: { label: string; url: string; list: string }[];
  statement: string; clueWords: string[]; examples: Example[]; size: string;
  spotIt: string; whyItFits: string; loopLines: string[];
  card: { line: string; cost: string; clue: string };
  picture: { unit: string; answerLabel: string; min: number; max: number } | null;
  steps: () => Step[];
}
```

`statement` marks clue words with `**double asterisks**`, rendered as `<mark>`.

**Step rule** (`steps.ts`), which reproduces the approved mockups exactly:

```ts
export function toSteps(rounds: Round[]): Step[] {
  const seen = new Set<string>();
  const steps: Step[] = [];
  let run: Round[] = [];
  const flush = () => {
    const [only] = run;
    if (run.length === 1 && only?.repeat) steps.push(...only.moves.map((m) => ({ moves: [m] })));
    else if (only?.group !== undefined) steps.push({ moves: run.flatMap((r) => r.repeat ?? r.moves) });
    else steps.push(...run.map((r) => ({ moves: r.moves })));
    run = [];
  };
  for (const round of rounds) {
    const repeated = seen.has(round.kind);
    seen.add(round.kind);
    if (run.length && (!repeated || run[0]?.group !== round.group)) flush();
    if (repeated) run.push(round);
    else steps.push(...round.moves.map((m) => ({ moves: [m] })));
  }
  if (run.length) flush();
  return steps;
}

export function openStep(steps: Step[], at: number): Step[] {
  return steps.flatMap((s, i) => (i === at ? s.moves.map((m) => ({ moves: [m] })) : [s]));
}
```

**Round kinds per question:**

| Question | Kinds | `group` / `repeat` |
|---|---|---|
| Daily Temperatures | `first`, `pops-N`; one `cleanup` round holding both leftover moves | none |
| Stock Span | `first`, `pops-N` | none |
| Edit Distance | one `edge` round for the first row (5 moves) and one for the first column (4 moves); per cell the winning move `replace`, `keep`, `delete`, `insert`; one `walk` round (5 moves) | cell rounds: `group` = row number, `repeat` = the write move only. The column round has `group: "edge"` |

**Port from:** `daily-temperatures/trace.js`, `stock-span/data.js`, `edit-distance/data.js` for moves; their `content` blocks for text; `shared/screens.js` (`DATA`, `TAKE`) for examples, size, card line, cost and clue.

**Trace tests.** Each test maps every step to `line|caption` strings joined by ` // ` and compares the whole list.

Daily Temperatures, input `[73,74,75,71,69,72,76,73]`, final answers `[1,1,4,2,1,1,0,0]`:

```ts
[
  "0|73° arrives", "2|73° waits", "0|74° vs 73°: warmer", "1|74° beats 73° → +1", "2|74° waits",
  "0|75° vs 74°: warmer // 1|75° beats 74° → +1 // 2|75° waits",
  "0|71° vs 75°: not warmer", "2|71° waits", "0|69° vs 71°: not warmer // 2|69° waits",
  "0|72° vs 69°: warmer", "1|72° beats 69° → +1", "1|72° beats 71° → +2", "2|72° waits",
  "0|76° vs 72°: warmer // 1|76° beats 72° → +1 // 1|76° beats 75° → +4 // 2|76° waits",
  "0|73° vs 76°: not warmer // 2|73° waits",
  "3|No warmer day for 73° → 0", "3|No warmer day for 76° → 0",
]
```

Stock Span, input `[100,80,60,70,60,75,75,85]`, final spans `[1,1,1,2,1,4,5,7]`:

```ts
[
  "0|100 arrives, span 1. Stack empty.", "3|Push 100 with span 1.", "0|80 arrives, span 1. 100 is higher: stop.", "3|Push 80 with span 1.",
  "0|60 arrives, span 1. 80 is higher: stop. // 3|Push 60 with span 1.",
  "0|70 arrives, span 1. 60 ≤ 70: pop.", "2|Take 60's 1 → span 2. 80 is higher: stop.", "3|Push 70 with span 2.",
  "0|60 arrives, span 1. 70 is higher: stop. // 3|Push 60 with span 1.",
  "0|75 arrives, span 1. 60 ≤ 75: pop.", "2|Take 60's 1 → span 2. 70 ≤ 75: pop.", "2|Take 70's 2 → span 4. 80 is higher: stop.", "3|Push 75 with span 4.",
  "0|75 arrives, span 1. 75 ≤ 75: pop. // 2|Take 75's 4 → span 5. 80 is higher: stop. // 3|Push 75 with span 5.",
  "0|85 arrives, span 1. 75 ≤ 85: pop. // 2|Take 75's 5 → span 6. 80 ≤ 85: pop. // 2|Take 80's 1 → span 7. 100 is higher: stop. // 3|Push 85 with span 7.",
]
```

Edit Distance, `spam` → `pale`, result 3:

```ts
[
  "0|Nothing → nothing: 0 edits.", "0|Insert p → 1.", "0|Insert a → 2.", "0|Insert l → 3.", "0|Insert e → 4.",
  "0|Delete s → 1. // 0|Delete p → 2. // 0|Delete a → 3. // 0|Delete m → 4.",
  "2|s vs p: different.", "2|s vs p: replace → 1", "2|s vs a: replace → 2 // 2|s vs l: replace → 3 // 2|s vs e: replace → 4",
  "1|p vs p: same letter.", "1|p vs p: keep → 1", "2|p vs a: replace → 2 // 2|p vs l: replace → 3 // 2|p vs e: replace → 4",
  "2|a vs p: different.", "2|a vs p: delete → 2", "1|a vs a: same letter.", "1|a vs a: keep → 1",
  "2|a vs l: different.", "2|a vs l: insert → 2", "2|a vs e: different.", "2|a vs e: insert → 3",
  "2|m vs p: delete → 3 // 2|m vs a: delete → 2 // 2|m vs l: replace → 2 // 2|m vs e: replace → 3",
  "3|Walk back: m → e.", "3|Walk back: insert l.", "3|Walk back: keep a.", "3|Walk back: keep p.", "3|Walk back: delete s.",
]
```

**Other tests:** between consecutive moves, Daily Temperatures and Stock Span add at most one answer and add or remove at most one stack item; Edit Distance writes at most one cell. Every `move.line` is a valid index of `loopLines`. `openStep` keeps the total move count. Every registry entry's `num` exists in the catalog and its slug is unique; every question has 2 or 3 examples and each example's `output` matches a solver written in the test.

## Task 3: Picture components

**Files:** create `components/interview/views/{BarsView,StackView,TableView,ChoicesView,WordsView}.tsx` with tests, and `components/interview/hooks/useExiting.ts` with test.

**Port from:** `shared/parts.js` (`chart`, `stack`, `table`, `choices`, `split`) and the matching rules in `shared/shared.css`.

- `BarsView` props: `values, min, max, unit, answerLabel, tones: Tone[], compare, answers, fresh, band, links` where `links` is the arrow pairs used by examples.
- `StackView` props: `label, items: {id, text}[], compare, incoming, leaving`. Items are keyed by `id` so they move and do not redraw. `useExiting(items, ms)` keeps a removed item for 450ms (900ms when it shows a leaving label).
- `TableView` and `ChoicesView` take `TableState` fields.
- No domain words in this folder.

**Tests:** each view renders the right tone classes, labels and counts from a small fixture; a removed stack item stays until the timer ends and then goes (fake timers).

## Task 4: Playback

**Files:** create `components/interview/hooks/{useInterviewPlayback,useInView}.ts` with tests; `components/interview/question/{SolvePanel,PlaybackControls,LoopLines}.tsx` with tests. Modify `sprite.svg`: add Tabler `player-play`, `player-pause`, `chevron-right`.

```ts
export function useInterviewPlayback(source: Step[], opts: { initial: number; reduced: boolean }): {
  steps: Step[]; at: number; move: number; playing: boolean; canPlay: boolean;
  seek: (i: number) => void; next: () => void; back: () => void;
  toggle: () => void; pause: () => void; openCurrent: () => void;
};
export function useInView(ref: RefObject<HTMLElement | null>): boolean; // at least half visible
```

**Behaviour, each with a test (fake timers, 1100ms per move, 1600ms per step):**

- Starts paused at `initial`, clamped to a valid step.
- Arriving at a replay step by Next, Back or the step bar plays its moves once, then stops.
- Play advances through steps until the last, then stops; Play at the end restarts.
- Pause freezes on the current move; Play resumes from the next one.
- `openCurrent` splits the step and stays on the move being shown.
- With reduced motion every step is already split, and there is no Play button.
- When the Solution screen leaves view, playback pauses and arrow keys do nothing.

`useExiting` and CSS transitions are off under reduced motion. Use `prefersReducedMotion` from `lib/visualizer/core/motion`.

## Task 5: Question page

**Files:** create `app/interview/[slug]/page.tsx`; `components/interview/question/{QuestionPager,QuestionHeader,ProblemLinks,AskPanel,Examples,TakeawayCard}.tsx` with tests; `css/view-interview/{question,solution,takeaway,views}.css`. Modify `css/wiki.css` (imports), `css/responsive.css`, `css/tokens.css` and `css/themes.css` (add `--iv-now`: `#6366f1`, light `#4f46e5`), `components/mobile/SwipeGestures.tsx` and its test.

**Port from:** `shared/page.js`, `shared/screens.js`, `shared/shared.css`.

- Route: `generateStaticParams` from the registry, `robots` off, unknown slug → `notFound()`. The page has its own header and no app top bar, as in the mockups.
- `QuestionPager`: three `100dvh` sections with mandatory vertical scroll snap and the small arrow hint.
- `QuestionHeader`: back link, title, links (two shown, the rest behind `+N`), screen tag; on Solution the tag links to `/interview/?view=pattern&pattern=<id>`.
- `AskPanel`: statement, `Examples`, size line, Show pattern / Hide pattern sheet with Spot it and Why it fits.
- `Examples`: horizontal scroll snap, dots, arrow keys only while the Question screen is in view. Mark the track `data-own-swipe`, and make `SwipeGestures` ignore touches inside `[data-own-swipe]`, so a swipe that starts near the screen edge does not navigate back.
- `SolvePanel` layout: phone, values on top and loop lines + caption beside the structure; laptop, values left at full height and the rest in a right column; sideways phone, as in the mockup. For a table, the table is the values view and the choices take the structure's place. A question with no structure gives that space to the loop lines.
- `TakeawayCard`: title, pattern name, thumbnail, card line, cost, clue, loop lines, previous and next among built questions in `inMapOrder()`, wrapping at the ends.
- The step is read from `?step=` on load and written with `history.replaceState`; junk falls back to 0.

**Tests:** header shows `+N` past two links; pattern is hidden until Show pattern; example dots and arrow keys change the example; previous and next point at the right slugs; `?step=` junk gives step 0; the swipe test covers a touch inside `[data-own-swipe]`.

## Task 6: Entry page

**Files:** create `app/interview/page.tsx`; `components/interview/entry/{EntryPage,PatternTiles,QuestionList}.tsx` with tests; `lib/interview/search.ts` with test; `lib/storage/interview-entry.ts` with test; `css/view-interview/entry.css`. Modify `lib/storage/keys.ts` (`interviewEntry`).

**Port from:** `browse/browse.js` and the entry rules in `shared/shared.css`.

- Top bar: `IndexTopbar`, as on the Visualizer landing page.
- `searchProblems(text): number[]` matches number, `lc-<number>`, title, pattern, variant and, for built questions, clue words; case ignored.
- By pattern: 22 tiles; one open at a time; tiles with nothing ready are dimmed but open.
- By question: sorted by number, compact rows; unbuilt greyed; the pattern line opens its tile.
- Typing in search shows the list view of matches.
- View and open tile are written to the URL (`?view=&pattern=`) with `history.replaceState`, and the query is kept in `sessionStorage` through `lib/storage/interview-entry.ts`. The question page's back link reads it. Junk values fall back to defaults.
- A list filter is added only when a second list exists, so none now.

**Tests:** search cases `739`, `warmer`, `monotonic`, `drop old`, no match; URL restores view and open tile; dimmed class only on tiles with nothing ready; back link carries the saved query.

## Task 7: Reaching the section, offline

**Files:** modify `app/page.tsx` and `app/page.test.tsx` (home card after Visualizer), `components/chrome/Breadcrumb.tsx` and test (label "Interview Problems"), `components/home/PinnedWikis.tsx` comment if it names the non-wiki cards, `app/sw.ts`, `app/sw.test.ts`.

Add before the article matcher:

```ts
{
  // Query strings only restore view state, so one cached copy serves them all.
  matcher: ({ url }) => url.pathname.startsWith("/wiki-fe/interview/"),
  handler: new StaleWhileRevalidate({ cacheName: "wiki-interview", matchOptions: { ignoreSearch: true } }),
},
```

**Tests:** home page links to `/interview/`; `sw.test.ts` expects `wiki-interview` and `ignoreSearch`.

## Task 8: Docs, browser tests and the one full run

**Files:** create `tests/e2e/test_interview.py`; modify `CONVENTIONS.md` (short "Interview Problems" section: folder layout, no domain words in views, how a question is added) and `CLAUDE.md` (session-start row pointing at the spec; show the owner the exact row and get approval before editing that file).

**E2e, only what needs a browser:**

- At 320×568, 390×664, 844×390 and 1280×620, for all three questions: every screen and every Solution step fits with no inner overflow.
- Vertical scroll snaps between the three screens; arrow keys act on the screen in view.
- Open tile → question → Back returns to the same open tile.

**Run once, in order:** `pnpm typecheck`, `pnpm lint`, `pnpm test:all`, `pnpm build:e2e`, then only `tests/e2e/test_interview.py`. Fix every failure seen.

**Check by hand on the built site:** dark and light themes with the Emerald accent (current stays indigo); reduced motion; a real phone, including swiping examples from the screen edge; open a question, go offline, reload it.

## Adding a question

1. Mock it in `mockups/interview-visualizer/` with shared parts and get its look approved; a new picture kind needs its own approval.
2. Check the draft words with the owner: statement, clue words, examples, card line, loop lines, Spot it, Why it fits.
3. Hand-work the expected step list, write `trace.test.ts`, then `trace.ts` and `content.ts`.
4. Add it to `registry.ts`. Route, tile count, list, previous and next follow by themselves.
