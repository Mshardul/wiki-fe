import type { Round, Step } from "./types";

// A move shape plays move by move the first time; later repeats fold into one step.
export function toSteps(rounds: Round[]): Step[] {
  const seen = new Set<string>();
  const steps: Step[] = [];
  let run: Round[] = [];
  const flush = () => {
    const [only] = run;
    if (run.length === 1 && only?.repeat) steps.push(...only.moves.map((m) => ({ moves: [m] })));
    else if (only?.group !== undefined)
      steps.push({ moves: run.flatMap((r) => r.repeat ?? r.moves) });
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
