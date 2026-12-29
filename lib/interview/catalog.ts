// Generated once from the approved mockups; edit by hand from here on.
import type { Pattern, PatternId, Problem } from "./types";

export const PATTERNS: Pattern[] = [
  {
    id: "two-pointers",
    name: "Two pointers",
    hint: "move two indexes",
    variants: [
      { name: "Close in from both ends", problems: [345, 11, 1679] },
      { name: "Slow writes, fast reads", problems: [283, 443] },
      { name: "Walk two sequences", problems: [1768, 392] },
      { name: "Reverse in pieces", problems: [151] },
    ],
  },
  {
    id: "sliding-window",
    name: "Sliding window",
    hint: "grow and shrink a range",
    variants: [
      { name: "Fixed size", problems: [643, 1456] },
      { name: "Longest valid window", problems: [1004, 1493] },
    ],
  },
  {
    id: "prefix-sum",
    name: "Prefix sum",
    hint: "keep running totals",
    variants: [
      { name: "Running total", problems: [1732, 724] },
      { name: "Pass from each side", problems: [238] },
    ],
  },
  {
    id: "one-pass-keep-best",
    name: "One pass, keep best",
    hint: "scan once, remember",
    variants: [{ name: "Remember what matters so far", problems: [1431] }],
  },
  {
    id: "math",
    name: "Math",
    hint: "number property",
    variants: [{ name: "Greatest common divisor", problems: [1071] }],
  },
  {
    id: "hash-map-and-set",
    name: "Hash map and set",
    hint: "look up instantly",
    variants: [
      { name: "Is it there", problems: [2215] },
      { name: "Count, then compare", problems: [1207, 1657, 2352] },
    ],
  },
  {
    id: "stack",
    name: "Stack",
    hint: "last in, first out",
    variants: [
      { name: "Cancel with previous", problems: [2390, 735] },
      { name: "Nested structure", problems: [394] },
    ],
  },
  {
    id: "monotonic-stack",
    name: "Monotonic stack",
    hint: "next bigger or smaller",
    variants: [
      { name: "Answer the popped day", problems: [739] },
      { name: "Answer today from popped", problems: [901] },
    ],
  },
  {
    id: "queue",
    name: "Queue",
    hint: "first in, first out",
    variants: [
      { name: "Drop old from front", problems: [933] },
      { name: "Take turns", problems: [649] },
    ],
  },
  {
    id: "linked-list",
    name: "Linked list",
    hint: "move and relink nodes",
    variants: [
      { name: "Fast and slow pointer", problems: [2095, 2130] },
      { name: "Rewire links", problems: [206, 328] },
    ],
  },
  {
    id: "tree-dfs",
    name: "Tree DFS",
    hint: "go deep, then back",
    variants: [
      { name: "Combine children's answers", problems: [104, 872, 236] },
      { name: "Carry state down path", problems: [1448, 437, 1372] },
    ],
  },
  {
    id: "tree-bfs",
    name: "Tree BFS",
    hint: "one level at a time",
    variants: [{ name: "Level by level", problems: [199, 1161] }],
  },
  {
    id: "binary-search-tree",
    name: "Binary search tree",
    hint: "smaller left, bigger right",
    variants: [{ name: "Follow the ordering", problems: [700, 450] }],
  },
  {
    id: "graph-traversal",
    name: "Graph traversal",
    hint: "visit neighbours once",
    variants: [
      { name: "Visit what's connected", problems: [841, 547] },
      { name: "Edges with direction or weight", problems: [1466, 399] },
      { name: "Shortest steps on grid", problems: [1926, 994] },
    ],
  },
  {
    id: "heap",
    name: "Heap",
    hint: "best item on top",
    variants: [
      { name: "Keep the k best", problems: [215, 2542] },
      { name: "Cheapest from two ends", problems: [2462] },
      { name: "Smallest available", problems: [2336] },
    ],
  },
  {
    id: "binary-search",
    name: "Binary search",
    hint: "halve the range",
    variants: [
      { name: "On sorted values", problems: [374, 2300] },
      { name: "Toward a peak", problems: [162] },
      { name: "On the answer", problems: [875] },
    ],
  },
  {
    id: "greedy",
    name: "Greedy",
    hint: "take the best now",
    variants: [
      { name: "Take it when allowed", problems: [605] },
      { name: "Keep the smallest so far", problems: [334] },
      { name: "Sort by end, keep what fits", problems: [435, 452] },
    ],
  },
  {
    id: "backtracking",
    name: "Backtracking",
    hint: "try, undo, try next",
    variants: [{ name: "Choose, explore, undo", problems: [17, 216] }],
  },
  {
    id: "1d-dp",
    name: "1D DP",
    hint: "build on last answers",
    variants: [{ name: "From last few answers", problems: [1137, 746, 198, 790] }],
  },
  {
    id: "2d-dp",
    name: "2D DP",
    hint: "fill a table",
    variants: [
      { name: "Two strings", problems: [1143, 72] },
      { name: "Grid paths", problems: [62] },
      { name: "Switching between states", problems: [714] },
    ],
  },
  {
    id: "bit-manipulation",
    name: "Bit manipulation",
    hint: "work on bits",
    variants: [
      { name: "XOR cancels pairs", problems: [136] },
      { name: "Work bit by bit", problems: [338, 1318] },
    ],
  },
  {
    id: "trie",
    name: "Trie",
    hint: "shared prefixes",
    variants: [{ name: "Walk by prefix", problems: [208, 1268] }],
  },
];

const TITLES: Record<number, string> = {
  11: "Container With Most Water",
  17: "Letter Combinations of a Phone Number",
  62: "Unique Paths",
  72: "Edit Distance",
  104: "Maximum Depth of Binary Tree",
  136: "Single Number",
  151: "Reverse Words in a String",
  162: "Find Peak Element",
  198: "House Robber",
  199: "Binary Tree Right Side View",
  206: "Reverse Linked List",
  208: "Implement Trie (Prefix Tree)",
  215: "Kth Largest Element in an Array",
  216: "Combination Sum III",
  236: "Lowest Common Ancestor of a Binary Tree",
  238: "Product of Array Except Self",
  283: "Move Zeroes",
  328: "Odd Even Linked List",
  334: "Increasing Triplet Subsequence",
  338: "Counting Bits",
  345: "Reverse Vowels of a String",
  374: "Guess Number Higher or Lower",
  392: "Is Subsequence",
  394: "Decode String",
  399: "Evaluate Division",
  435: "Non-overlapping Intervals",
  437: "Path Sum III",
  443: "String Compression",
  450: "Delete Node in a BST",
  452: "Minimum Number of Arrows to Burst Balloons",
  547: "Number of Provinces",
  605: "Can Place Flowers",
  643: "Maximum Average Subarray I",
  649: "Dota2 Senate",
  700: "Search in a Binary Search Tree",
  714: "Best Time to Buy and Sell Stock with Transaction Fee",
  724: "Find Pivot Index",
  735: "Asteroid Collision",
  739: "Daily Temperatures",
  746: "Min Cost Climbing Stairs",
  790: "Domino and Tromino Tiling",
  841: "Keys and Rooms",
  872: "Leaf-Similar Trees",
  875: "Koko Eating Bananas",
  901: "Online Stock Span",
  933: "Number of Recent Calls",
  994: "Rotting Oranges",
  1004: "Max Consecutive Ones III",
  1071: "Greatest Common Divisor of Strings",
  1137: "N-th Tribonacci Number",
  1143: "Longest Common Subsequence",
  1161: "Maximum Level Sum of a Binary Tree",
  1207: "Unique Number of Occurrences",
  1268: "Search Suggestions System",
  1318: "Minimum Flips to Make a OR b Equal to c",
  1372: "Longest ZigZag Path in a Binary Tree",
  1431: "Kids With the Greatest Number of Candies",
  1448: "Count Good Nodes in Binary Tree",
  1456: "Maximum Number of Vowels in a Substring of Given Length",
  1466: "Reorder Routes to Make All Paths Lead to the City Zero",
  1493: "Longest Subarray of 1's After Deleting One Element",
  1657: "Determine if Two Strings Are Close",
  1679: "Max Number of K-Sum Pairs",
  1732: "Find the Highest Altitude",
  1768: "Merge Strings Alternately",
  1926: "Nearest Exit from Entrance in Maze",
  2095: "Delete the Middle Node of a Linked List",
  2130: "Maximum Twin Sum of a Linked List",
  2215: "Find the Difference of Two Arrays",
  2300: "Successful Pairs of Spells and Potions",
  2336: "Smallest Number in Infinite Set",
  2352: "Equal Row and Column Pairs",
  2390: "Removing Stars From a String",
  2462: "Total Cost to Hire K Workers",
  2542: "Maximum Subsequence Score",
};

// Slugs that LeetCode does not derive from the title.
const URL_SLUGS: Record<number, string> = {};

const slugOf = (title: string) =>
  title
    .toLowerCase()
    .replace(/['()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");

function problem(num: number, pattern: PatternId, variant: string): Problem {
  const title = TITLES[num] ?? "";
  const url = `https://leetcode.com/problems/${URL_SLUGS[num] ?? slugOf(title)}/`;
  return { num, title, url, pattern, variant };
}

export const PROBLEMS: ReadonlyMap<number, Problem> = new Map(
  PATTERNS.flatMap((p) =>
    p.variants.flatMap((v) => v.problems.map((n) => [n, problem(n, p.id, v.name)] as const)),
  ),
);

export function inMapOrder(): number[] {
  return PATTERNS.flatMap((p) => p.variants.flatMap((v) => v.problems));
}
