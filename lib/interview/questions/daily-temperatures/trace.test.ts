import { openStep, toSteps } from "../../steps";
import { rounds } from "./trace";

const EXPECTED = [
  "0|73° arrives",
  "2|73° waits",
  "0|74° vs 73°: warmer",
  "1|74° beats 73° → +1",
  "2|74° waits",
  "0|75° vs 74°: warmer // 1|75° beats 74° → +1 // 2|75° waits",
  "0|71° vs 75°: not warmer",
  "2|71° waits",
  "0|69° vs 71°: not warmer // 2|69° waits",
  "0|72° vs 69°: warmer",
  "1|72° beats 69° → +1",
  "1|72° beats 71° → +2",
  "2|72° waits",
  "0|76° vs 72°: warmer // 1|76° beats 72° → +1 // 1|76° beats 75° → +4 // 2|76° waits",
  "0|73° vs 76°: not warmer // 2|73° waits",
  "3|No warmer day for 73° → 0",
  "3|No warmer day for 76° → 0",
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

it("changes one answer and one stack item at a time", () => {
  const states = moves.map((m) => m.state).filter((s) => s.kind === "bars");
  states.reduce((a, b) => {
    const solved = b.answers.filter((v, i) => v !== a.answers[i]).length;
    const ids = (s: typeof a) => s.stack.map((i) => i.id);
    const changed = [
      ...ids(a).filter((i) => !ids(b).includes(i)),
      ...ids(b).filter((i) => !ids(a).includes(i)),
    ];
    expect(solved).toBeLessThanOrEqual(1);
    expect(changed.length).toBeLessThanOrEqual(1);
    return b;
  });
  expect(states.at(-1)?.answers).toEqual([1, 1, 4, 2, 1, 1, 0, 0]);
});
