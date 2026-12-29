export type PatternId =
  | "two-pointers"
  | "sliding-window"
  | "prefix-sum"
  | "one-pass-keep-best"
  | "math"
  | "hash-map-and-set"
  | "stack"
  | "monotonic-stack"
  | "queue"
  | "linked-list"
  | "tree-dfs"
  | "tree-bfs"
  | "binary-search-tree"
  | "graph-traversal"
  | "heap"
  | "binary-search"
  | "greedy"
  | "backtracking"
  | "1d-dp"
  | "2d-dp"
  | "bit-manipulation"
  | "trie";

export interface Problem {
  num: number;
  title: string;
  url: string;
  pattern: PatternId;
  variant: string;
}

export interface Pattern {
  id: PatternId;
  name: string;
  hint: string;
  variants: { name: string; problems: number[] }[];
}

export type Tone = "now" | "wait" | "done" | "idle";

export interface BarsState {
  kind: "bars";
  values: number[];
  current: number | null;
  stack: { id: number; label: string }[];
  compare: number | null;
  answers: (number | null)[];
  solved: number[];
  incoming: string | null;
  band: [number, number] | null;
  leaving: Record<number, string>;
}

export interface Choice {
  name: string;
  value: string;
  win: boolean;
}

export interface TableState {
  kind: "table";
  rows: string[];
  cols: string[];
  cells: (number | null)[][];
  marks: Record<string, Tone>;
  choicesTitle: string;
  choices: Choice[];
}

export type ViewState = BarsState | TableState;

export interface Move {
  caption: string;
  line: number;
  state: ViewState;
}

export interface Step {
  moves: Move[];
}

export interface Round {
  kind: string;
  moves: Move[];
  repeat?: Move[];
  group?: string;
}

export interface Example {
  input: string;
  output: string;
  text: string;
  picture:
    | { kind: "bars"; values: number[]; answers: (number | null)[]; pair: [number, number] }
    | { kind: "words"; words: string[] };
}

export interface BarScale {
  unit: string;
  answerLabel: string;
  min: number;
  max: number;
}

export interface Question {
  num: number;
  slug: string;
  links: { label: string; url: string; list: string }[];
  statement: string;
  clueWords: string;
  examples: Example[];
  size: string;
  spotIt: string;
  whyItFits: string;
  loopLines: string[];
  legend: [string, string, string, string];
  card: { line: string; cost: string; clue: string };
  picture: BarScale | null;
  steps: () => Step[];
}
