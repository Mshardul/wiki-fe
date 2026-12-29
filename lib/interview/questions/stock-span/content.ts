import { toSteps } from "../../steps";
import type { Question } from "../../types";
import { rounds } from "./trace";

export const stockSpan: Question = {
  num: 901,
  slug: "stock-span",
  links: [
    {
      label: "LC-901",
      url: "https://leetcode.com/problems/online-stock-span/",
      list: "LeetCode 75",
    },
  ],
  statement:
    "Prices arrive one by one. How many **days in a row**, ending today, were **≤ today**?",
  clueWords: "days in a row ≤ today",
  examples: [
    {
      input: "[100,80,60,70,60,75,75,85]",
      output: "[1,1,1,2,1,4,5,7]",
      text: "At 75 the span is **4**: 60, 70, 60, 75.",
      picture: {
        kind: "bars",
        values: [100, 80, 60, 70, 60, 75, 75, 85],
        answers: [null, null, null, null, null, 4, null, null],
        pair: [2, 5],
      },
    },
    {
      input: "[50,50,50]",
      output: "[1,2,3]",
      text: "Equal prices count: third day spans **3**.",
      picture: { kind: "bars", values: [50, 50, 50], answers: [null, null, 3], pair: [0, 2] },
    },
  ],
  size: "up to 10,000 calls: walking back day by day is too slow",
  spotIt: "“How far back until something bigger” → **monotonic stack**.",
  whyItFits: "A price that today beats never matters again. Take its span and drop it.",
  loopLines: [
    "Today's span starts at 1",
    "While top price ≤ today's:",
    "    pop it and add its span",
    "Push today's price and span",
  ],
  legend: ["today", "in stack", "popped", "not seen"],
  card: {
    line: "Today swallows the spans of every price it beats.",
    cost: "O(1) per call on average",
    clue: "“days in a row ≤ today” → previous greater",
  },
  picture: { unit: "", answerLabel: "span", min: 40, max: 106 },
  steps: () => toSteps(rounds()),
};
