import { openStep, toSteps } from "../../steps";
import { rounds } from "./trace";

const EXPECTED = [
  "0|100 arrives, span 1. Stack empty.",
  "3|Push 100 with span 1.",
  "0|80 arrives, span 1. 100 is higher: stop.",
  "3|Push 80 with span 1.",
  "0|60 arrives, span 1. 80 is higher: stop. // 3|Push 60 with span 1.",
  "0|70 arrives, span 1. 60 ≤ 70: pop.",
  "2|Take 60's 1 → span 2. 80 is higher: stop.",
  "3|Push 70 with span 2.",
  "0|60 arrives, span 1. 70 is higher: stop. // 3|Push 60 with span 1.",
  "0|75 arrives, span 1. 60 ≤ 75: pop.",
  "2|Take 60's 1 → span 2. 70 ≤ 75: pop.",
  "2|Take 70's 2 → span 4. 80 is higher: stop.",
  "3|Push 75 with span 4.",
  "0|75 arrives, span 1. 75 ≤ 75: pop. // 2|Take 75's 4 → span 5. 80 is higher: stop. // 3|Push 75 with span 5.",
  "0|85 arrives, span 1. 75 ≤ 85: pop. // 2|Take 75's 5 → span 6. 80 ≤ 85: pop. // 2|Take 80's 1 → span 7. 100 is higher: stop. // 3|Push 85 with span 7.",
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
  expect(states.at(-1)?.answers).toEqual([1, 1, 1, 2, 1, 4, 5, 7]);
});
