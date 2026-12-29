---
role: spec
created: 2026-12-27
last_updated: 2026-12-29
status: draft
---

# Interview Problems: design

**Interview Problems** is a top-level section of the wiki for revising coding-interview problems by watching their solutions. Mockups: `docs/superpowers/mockups/interview-visualizer/`. Grouping of problems: `pattern-map.md` in the same folder.

## Intent

In an interview round a candidate has to see the solution before writing it. Solving every problem again on LeetCode is a slow way to revise. A learner should instead open a problem, watch its solution for two to four minutes, and be able to write the code afterwards.

The reader already knows data structures and has done some competitive programming. This is revision, not a course. The audience is the same small circle as the rest of the wiki.

## Goals

- Two ways in: pattern to variant to question, and question to pattern or variant.
- Every question plays its own solution.
- Visuals carry the explanation; text is short and understandable on its own.
- Each screen fits one phone or laptop view without scrolling, down to 320×568.
- LeetCode 75 first, with more lists added later without rework.

## Non-goals

- Not an online judge or code runner, and no source code shown. The code's shape is taught by plain-English loop lines.
- No custom input. Each question has one fixed input that the Solution and Takeaway play, plus at most two more examples shown on the Question screen.
- Not a teaching course for beginners.
- No backend. Progress tracking is not part of this design.

## Anti-goals

The section has failed, even if it works, if any of these happen: a learner has to scroll to follow a solution; a picture needs a paragraph to be understood; the structure a pattern is built on (stack, queue, heap) is only implied by colour; a step skips a change so the learner has to guess what happened.

## Constraints

- Lives inside `wiki-fe`: Next.js static export on GitHub Pages. Question pages already opened work offline, so the service worker must cache this section's pages as they are visited.
- Follows the wiki's theme presets, light and dark.
- Has its own page design, separate from the Visualizer's.
- Problem statements are written in our own short words and link to the original; they are not copied.

## Approaches

| Approach | Trade-off |
|---|---|
| One page per variant, questions switch inside it | Shows siblings together; every question in a variant must fit one picture |
| One page per question, grouped by the pattern index | Each page is free to differ; family is seen through the index |
| Step files written per question by an AI | Fast to produce; steps are hard to verify |

One page per question is used, with variants shown as groups in the pattern index: the takeaway, links and fixed input all belong to one question, and each page can belong to several lists. Every trace comes from actually running the solution on the fixed input.

## Pages

The section lives at `/interview/` and is linked from a home page card beside Visualizer's.

### Entry page

A switch between **By pattern** and **By question**, with search by number, name, pattern, variant or, for built questions, clue words.

- **By pattern:** a tile per pattern with its name, a small diagram of the pattern's defining move, a few words of hint and the number of questions ready. Tiles with nothing ready are dimmed but still open. A tile opens to its variants and their questions.
- **By question:** every problem sorted by its number, in compact rows with its pattern, variant and, once built, the clue words from its statement. Tapping the pattern line opens that tile.
- Problems not yet built are listed greyed out.
- Once a second list exists, the entry page gets a filter by list.
- The entry page scrolls normally. The no-scroll rule applies to question pages. The reference is `browse/page.html` in the mockups folder.

### Question page

One page with three parts stacked vertically, each exactly one screen, with scroll snapping and a small arrow hinting at more below.

1. **Question:** the problem in our own words with clue words marked; then examples, each with input, output, a picture with one answer worked out and one line explaining it; then the size limit and what it rules out. Two examples usually, three at most, moved between by swiping, the dots or arrow keys; the extra ones show cases people get wrong. **Show pattern** opens **Spot it** (pattern) and **Why it fits** as a sheet over the example, so nothing is resized and the reader can try to recognise the pattern first. The reference is the Question screen of any question's `page.html` in the mockups folder.
2. **Solution:** the playback.
3. **Takeaway:** a card to re-read in ten seconds: title, pattern name, the small diagram of the pattern's move, one line, cost, the clue words that point to the pattern, and the loop lines. Previous and next buttons at the bottom move through built questions in pattern map order, so problems of one pattern come together. The reference is the Takeaway screen of any question's `page.html` in the mockups folder.

Every part shows the title, a back link to the entry page and the problem links. Each question holds a list of links (`LC-739` and later others); two show, the rest sit behind `+N`. The pattern tag on the solution links back to its tile.

### URL

The URL holds the entry view, the open tile and the playback step. Back from a question returns to the same tile, still open.

## Question data

Each question holds its statement with clue words, examples, size limit, Spot it, Why it fits, loop lines, fixed input, the card's one line, cost, links, pattern and variant. Each link names the list it comes from, and a problem belongs to a list when it has a link from it.

## Playback

- **Picture.** The structure the pattern is built on is drawn as itself and every operation on it is animated: the new item arrives, is compared, items pop out showing their result, the item is pushed.
- **Loop lines.** The body of the solution's loop as two to four plain-English lines, with the current line highlighted as it plays. Never source code.
- **Layout.** The values being worked on get the most room. The reference is `grid.html` in the mockups folder.
  - *Phone:* values across the full width; below them the loop lines and caption on the left and the structure on the right; then the step bar and buttons.
  - *Laptop:* values alone on the left at full height; the right column holds, top to bottom, loop lines, structure, caption, step bar and buttons.
  - *Phone held sideways:* values and structure side by side, with loop lines, caption and controls in a right column.
  - *Tables:* the table is the values view, and the candidate moves take the structure's place.
  - *No separate structure* (two pointers, sliding window): loop lines and caption take that space; nothing is added as filler.
- **Controls.** A step bar with back, play and next icons under it. Arrow keys step, only while the Solution screen is in view.
- **Autoplay.** Playback starts paused. Scrolling away from the Solution screen pauses it.
- **Steps.** The first time a kind of round happens, each change is its own step. A later round of the same kind is one step that replays all its moves, and can be opened into single-move steps. Pause freezes a replay where it is. Each question defines which rounds are of the same kind. No change is skipped, including setup and cleanup such as filling a table's first row or emptying the stack. The one-step replay is a deliberate departure from the Visualizer's rule that every cycle is stepped, because this section is for revision.
- **Captions.** One short line saying what just happened, such as `72° beats 69° → +1`. The caption box is two lines tall and fixed, so the controls never move.
- **Colours.** Indigo, fixed and independent of the accent preset: current. Amber: waiting or candidate. Green: answered or chosen. Grey: untouched. The legend sits behind a `?` button.
- **Motion.** Items keep their identity and move, so the eye can follow them. Reduced-motion settings turn animation and autoplay off, and replayed rounds are shown already opened into single moves.

## Fixed inputs

Inputs are chosen by hand to be small enough to read on a phone and to include the case people get wrong. For example, stock span has two equal prices and a long run of pops, and edit distance produces an answer that uses delete, keep, replace and insert. DP tables stay around five by five so cells remain readable.

## Grouping

22 patterns and 44 variants cover LeetCode 75; the mapping is in `pattern-map.md`. The grouping is ours, by how a problem is solved, not the list's own categories. Each problem has one home. A new list adds links to existing problems, and new problems join an existing variant or add one.

The problem list was checked against the official LeetCode 75 study plan on 2026-12-29: all 75 match.

## Mockups first

No pattern or question is built until its look is approved as an HTML mockup using shared styles and parts. The mockups stay in the repository as the reference and are updated when the design changes. The approved Solution screen layout is the one in `grid.html`.

The patterns need these pictures: bars with a stack; a DP table with its choices; an array with pointers or a window, and prefix rows; hash map, queue and linked list; tree, binary search tree, trie and heap; graph, grid and components; backtracking tree, bit columns and interval bars.

## Left to the builder

- Code structure, routes and component boundaries. Suggested: keep this section's code separate from the visualizer modules, sharing only the app shell, theme and storage helpers.
- Timing and sizes. About one second per replayed move works well.
- New orientation and short-height breakpoints go in `css/responsive.css`.
- Tests follow `CONVENTIONS.md`: each trace is checked against hand-worked expected steps.
