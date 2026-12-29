import { openStep, toSteps } from "../../steps";
import { rounds } from "./trace";

const EXPECTED = [
  "0|Nothing → nothing: 0 edits.",
  "0|Insert p → 1.",
  "0|Insert a → 2.",
  "0|Insert l → 3.",
  "0|Insert e → 4.",
  "0|Delete s → 1. // 0|Delete p → 2. // 0|Delete a → 3. // 0|Delete m → 4.",
  "2|s vs p: different.",
  "2|s vs p: replace → 1",
  "2|s vs a: replace → 2 // 2|s vs l: replace → 3 // 2|s vs e: replace → 4",
  "1|p vs p: same letter.",
  "1|p vs p: keep → 1",
  "2|p vs a: replace → 2 // 2|p vs l: replace → 3 // 2|p vs e: replace → 4",
  "2|a vs p: different.",
  "2|a vs p: delete → 2",
  "1|a vs a: same letter.",
  "1|a vs a: keep → 1",
  "2|a vs l: different.",
  "2|a vs l: insert → 2",
  "2|a vs e: different.",
  "2|a vs e: insert → 3",
  "2|m vs p: delete → 3 // 2|m vs a: delete → 2 // 2|m vs l: replace → 2 // 2|m vs e: replace → 3",
  "3|Walk back: m → e.",
  "3|Walk back: insert l.",
  "3|Walk back: keep a.",
  "3|Walk back: keep p.",
  "3|Walk back: delete s.",
];

const steps = toSteps(rounds());
const moves = steps.flatMap((s) => s.moves);

it("produces the approved steps", () => {
  expect(steps.map((s) => s.moves.map((m) => `${m.line}|${m.caption}`).join(" // "))).toEqual(
    EXPECTED,
  );
});

it("keeps every move when a step is opened", () => {
  const at = steps.findIndex((s) => s.moves.length > 1);
  expect(openStep(steps, at).flatMap((s) => s.moves)).toEqual(moves);
});

it("writes at most one cell at a time and ends at three edits", () => {
  const states = moves.map((m) => m.state).filter((s) => s.kind === "table");
  states.reduce((a, b) => {
    const changed = b.cells.flat().filter((v, i) => v !== a.cells.flat()[i]).length;
    expect(changed).toBeLessThanOrEqual(1);
    return b;
  });
  expect(states.at(-1)?.cells.at(-1)?.at(-1)).toBe(3);
});
