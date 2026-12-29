import type { BarsState, Move, Round } from "../../types";

export const TEMPS = [73, 74, 75, 71, 69, 72, 76, 73];

export function rounds(): Round[] {
  const stack: number[] = [];
  const answers: (number | null)[] = TEMPS.map(() => null);
  const out: Round[] = [];
  const temp = (i: number) => TEMPS[i] as number;
  const top = () => stack[stack.length - 1];
  const entry = (i: number) => ({ id: i, label: `d${i} · ${temp(i)}°` });
  const state = (current: number | null, extra: Partial<BarsState> = {}): BarsState => ({
    kind: "bars",
    values: TEMPS,
    current,
    stack: stack.map(entry),
    compare: null,
    answers: [...answers],
    solved: [],
    incoming: current !== null && !stack.includes(current) ? entry(current).label : null,
    band: null,
    leaving: Object.fromEntries(
      answers.flatMap((a, i) => (a === null ? [] : [[i, `d${i} waited ${a}`]])),
    ),
    ...extra,
  });

  TEMPS.forEach((t, day) => {
    const first = top();
    const moves: Move[] = [];
    let pops = 0;
    if (first === undefined) moves.push({ line: 0, caption: `${t}° arrives`, state: state(day) });
    else {
      const verdict = t > temp(first) ? "warmer" : "not warmer";
      const caption = `${t}° vs ${temp(first)}°: ${verdict}`;
      moves.push({ line: 0, caption, state: state(day, { compare: first }) });
    }
    for (let j = top(); j !== undefined && t > temp(j); j = top()) {
      stack.pop();
      answers[j] = day - j;
      pops += 1;
      const caption = `${t}° beats ${temp(j)}° → +${day - j}`;
      moves.push({ line: 1, caption, state: state(day, { solved: [j], compare: top() ?? null }) });
    }
    stack.push(day);
    moves.push({ line: 2, caption: `${t}° waits`, state: state(day) });
    out.push({ kind: day === 0 ? "first" : `pops-${pops}`, moves });
  });

  const cleanup: Move[] = [];
  for (let j = stack.pop(); j !== undefined; j = stack.pop()) {
    answers[j] = 0;
    const caption = `No warmer day for ${temp(j)}° → 0`;
    cleanup.push({ line: 3, caption, state: state(null, { solved: [j] }) });
  }
  out.push({ kind: "cleanup", moves: cleanup });
  return out;
}
