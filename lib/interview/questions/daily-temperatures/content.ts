import { toSteps } from "../../steps";
import type { Question } from "../../types";
import { rounds } from "./trace";

export const dailyTemperatures: Question = {
  num: 739,
  slug: "daily-temperatures",
  links: [
    {
      label: "LC-739",
      url: "https://leetcode.com/problems/daily-temperatures/",
      list: "LeetCode 75",
    },
  ],
  statement: "For each day, how many days until a **warmer** one? None means 0.",
  clueWords: "next warmer day",
  examples: [
    {
      input: "[73,74,75,71,69,72,76,73]",
      output: "[1,1,4,2,1,1,0,0]",
      text: "75° waits **4** days, until 76°.",
      picture: {
        kind: "bars",
        values: [73, 74, 75, 71, 69, 72, 76, 73],
        answers: [null, null, 4, null, null, null, null, null],
        pair: [2, 6],
      },
    },
    {
      input: "[70,70,75]",
      output: "[2,1,0]",
      text: "Equal is not warmer: day 0 waits **2**.",
      picture: { kind: "bars", values: [70, 70, 75], answers: [2, null, null], pair: [0, 2] },
    },
  ],
  size: "up to 100,000 days: checking every later day is too slow",
  spotIt: "“Next greater” for every element → **monotonic stack**.",
  whyItFits: "Unanswered days wait in a stack. A warm day settles the latest ones first.",
  loopLines: [
    "While today is warmer than the top:",
    "    pop it: wait = today − its day",
    "Push today",
    "End: days left on the stack get 0",
  ],
  legend: ["today", "waiting", "answered", "not seen"],
  card: {
    line: "Warm day settles the latest waiting days first.",
    cost: "O(n) time · O(n) stack",
    clue: "“days until a warmer one” → next greater",
  },
  picture: { unit: "°", answerLabel: "days waited", min: 60, max: 78 },
  steps: () => toSteps(rounds()),
};
