import { toSteps } from "../../steps";
import type { Question } from "../../types";
import { rounds } from "./trace";

export const editDistance: Question = {
  num: 72,
  slug: "edit-distance",
  links: [
    { label: "LC-72", url: "https://leetcode.com/problems/edit-distance/", list: "LeetCode 75" },
  ],
  statement:
    "Turn one word into another with the **fewest** edits: insert, delete or replace one letter.",
  clueWords: "two words, fewest edits",
  examples: [
    {
      input: '"spam" → "pale"',
      output: "3",
      text: "delete s, m → l, insert e = **3**",
      picture: { kind: "words", words: ["spam", "pam", "pal", "pale"] },
    },
    {
      input: '"cat" → "cats"',
      output: "1",
      text: "One insert = **1**",
      picture: { kind: "words", words: ["cat", "cats"] },
    },
    {
      input: '"ab" → ""',
      output: "2",
      text: "Empty target: delete every letter = **2**",
      picture: { kind: "words", words: ["ab", "b", ""] },
    },
  ],
  size: "words up to 500 letters: trying every edit order is too slow",
  spotIt: "Two strings, fewest edits → **DP over both prefixes**.",
  whyItFits: "The answer for two prefixes comes from three smaller pairs.",
  loopLines: [
    "First row and column: count up",
    "Same letter: copy ↖",
    "Else 1 + smallest of ↖ ↑ ←",
    "Walk back from the corner for the edits",
  ],
  legend: ["this cell", "choices", "chosen", "not filled"],
  card: {
    line: "Each cell picks the cheapest of three smaller pairs.",
    cost: "O(m·n) time · one row of memory",
    clue: "“two words, fewest edits” → DP on prefixes",
  },
  picture: null,
  steps: () => toSteps(rounds()),
};
