import { inMapOrder } from "./catalog";
import { dailyTemperatures } from "./questions/daily-temperatures/content";
import { editDistance } from "./questions/edit-distance/content";
import { stockSpan } from "./questions/stock-span/content";
import type { Question } from "./types";

export const QUESTIONS: Question[] = [dailyTemperatures, stockSpan, editDistance];

export function getQuestion(slug: string): Question | undefined {
  return QUESTIONS.find((q) => q.slug === slug);
}

// Previous and next walk the built questions in pattern map order, wrapping at the ends.
export function neighbours(num: number): { prev: Question; next: Question } | null {
  const built = inMapOrder().flatMap((n) => QUESTIONS.find((q) => q.num === n) ?? []);
  const at = built.findIndex((q) => q.num === num);
  if (at < 0 || built.length < 2) return null;
  const pick = (step: number) => built[(at + step + built.length) % built.length] as Question;
  return { prev: pick(-1), next: pick(1) };
}
