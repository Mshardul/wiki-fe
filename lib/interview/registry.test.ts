import { PROBLEMS } from "./catalog";
import { getQuestion, neighbours, QUESTIONS } from "./registry";

function spans(prices: number[]) {
  return prices.map((p, i) => {
    let n = 0;
    while (i - n >= 0 && (prices[i - n] as number) <= p) n++;
    return n;
  });
}

const waits = (temps: number[]) =>
  temps.map((t, i) => {
    const at = temps.findIndex((u, j) => j > i && u > t);
    return at < 0 ? 0 : at - i;
  });

function edits(a: string, b: string): number {
  if (!a || !b) return a.length + b.length;
  const same = a.at(-1) === b.at(-1);
  return Math.min(
    edits(a.slice(0, -1), b.slice(0, -1)) + (same ? 0 : 1),
    edits(a.slice(0, -1), b) + 1,
    edits(a, b.slice(0, -1)) + 1,
  );
}

const SOLVERS: Record<string, (input: string) => string> = {
  "daily-temperatures": (s) => JSON.stringify(waits(JSON.parse(s))),
  "stock-span": (s) => JSON.stringify(spans(JSON.parse(s))),
  "edit-distance": (s) => {
    const [a = "", b = ""] = s.split(" → ").map((w) => JSON.parse(w) as string);
    return String(edits(a, b));
  },
};

it("registers only catalogued problems with unique slugs", () => {
  for (const q of QUESTIONS) expect(PROBLEMS.has(q.num)).toBe(true);
  expect(new Set(QUESTIONS.map((q) => q.slug)).size).toBe(QUESTIONS.length);
});

it("gives two or three examples whose outputs are right", () => {
  for (const q of QUESTIONS) {
    expect(q.examples.length).toBeGreaterThanOrEqual(2);
    expect(q.examples.length).toBeLessThanOrEqual(3);
    for (const e of q.examples) expect(SOLVERS[q.slug]?.(e.input)).toBe(e.output);
  }
});

it("points every move at a real loop line", () => {
  for (const q of QUESTIONS)
    for (const m of q.steps().flatMap((s) => s.moves)) expect(q.loopLines[m.line]).toBeTruthy();
});

it("walks neighbours in pattern map order and wraps", () => {
  expect(neighbours(739)?.next.slug).toBe("stock-span");
  expect(neighbours(739)?.prev.slug).toBe("edit-distance");
  expect(neighbours(72)?.next.slug).toBe("daily-temperatures");
  expect(getQuestion("nope")).toBeUndefined();
});
