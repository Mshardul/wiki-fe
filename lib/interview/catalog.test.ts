import { readFileSync } from "node:fs";
import { inMapOrder, PATTERNS, PROBLEMS } from "./catalog";
import { THUMBS } from "./thumbs";

const map = readFileSync("docs/superpowers/mockups/interview-visualizer/pattern-map.md", "utf8");

it("holds 75 problems, 22 patterns and 44 variants, one home each", () => {
  expect(PROBLEMS.size).toBe(75);
  expect(PATTERNS).toHaveLength(22);
  expect(PATTERNS.flatMap((p) => p.variants)).toHaveLength(44);
  expect(new Set(inMapOrder()).size).toBe(inMapOrder().length);
  expect(inMapOrder()).toHaveLength(75);
});

it("links each problem as the pattern map does", () => {
  const urls = [...map.matchAll(/\[LC-(\d+)\]\(([^)]+)\)/g)];
  expect(urls).toHaveLength(75);
  for (const [, num, url] of urls) expect(PROBLEMS.get(Number(num))?.url).toBe(url);
});

it("has a picture and a hint for every pattern", () => {
  for (const p of PATTERNS) {
    expect(THUMBS[p.id]).toBeTruthy();
    expect(p.hint).toBeTruthy();
  }
});
