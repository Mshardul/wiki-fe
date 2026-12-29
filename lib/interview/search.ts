import { PATTERNS, PROBLEMS } from "./catalog";
import { QUESTIONS } from "./registry";

const PATTERN_NAMES = new Map(PATTERNS.map((p) => [p.id, p.name]));

export function searchProblems(text: string): number[] {
  const needle = text.trim().toLowerCase();
  return [...PROBLEMS.values()]
    .filter((p) => {
      const clue = QUESTIONS.find((q) => q.num === p.num)?.clueWords ?? "";
      const name = PATTERN_NAMES.get(p.pattern);
      return `${p.num} lc-${p.num} ${p.title} ${name} ${p.variant} ${clue}`
        .toLowerCase()
        .includes(needle);
    })
    .map((p) => p.num)
    .sort((a, b) => a - b);
}
