import type { BarsState, Move, Round } from "../../types";

export const PRICES = [100, 80, 60, 70, 60, 75, 75, 85];

export function rounds(): Round[] {
  const stack: number[] = [];
  const spans: (number | null)[] = PRICES.map(() => null);
  const out: Round[] = [];
  const price = (i: number) => PRICES[i] as number;
  const top = () => stack[stack.length - 1];
  const entry = (i: number, span: number) => `${price(i)} · span ${span}`;

  PRICES.forEach((today, day) => {
    let span = 1;
    let pops = 0;
    const moves: Move[] = [];
    const state = (solved: number[] = []): BarsState => {
      const pushed = stack.includes(day);
      return {
        kind: "bars",
        values: PRICES,
        current: day,
        stack: stack.map((i) => ({ id: i, label: entry(i, spans[i] ?? 1) })),
        compare: pushed ? null : (top() ?? null),
        answers: [...spans],
        solved,
        incoming: pushed ? null : entry(day, span),
        band: [day - span + 1, day],
        leaving: Object.fromEntries(
          spans.flatMap((s, i) => (s === null ? [] : [[i, `+${s} to today`]])),
        ),
      };
    };
    const beats = () => {
      const j = top();
      return j !== undefined && price(j) <= today;
    };
    const verdict = () => {
      const j = top();
      if (j === undefined) return "Stack empty.";
      return beats() ? `${price(j)} ≤ ${today}: pop.` : `${price(j)} is higher: stop.`;
    };
    moves.push({ line: 0, caption: `${today} arrives, span 1. ${verdict()}`, state: state() });
    while (beats()) {
      const j = stack.pop() as number;
      span += spans[j] as number;
      pops += 1;
      const caption = `Take ${price(j)}'s ${spans[j]} → span ${span}. ${verdict()}`;
      moves.push({ line: 2, caption, state: state() });
    }
    stack.push(day);
    spans[day] = span;
    moves.push({ line: 3, caption: `Push ${today} with span ${span}.`, state: state([day]) });
    out.push({ kind: day === 0 ? "first" : `pops-${pops}`, moves });
  });
  return out;
}
