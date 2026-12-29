import { toSteps } from "./steps";
import type { Move, Round } from "./types";

const move = (caption: string): Move => ({
  caption,
  line: 0,
  state: { kind: "table", rows: [], cols: [], cells: [], marks: {}, choicesTitle: "", choices: [] },
});
const round = (kind: string, captions: string[], extra: Partial<Round> = {}): Round => ({
  kind,
  moves: captions.map(move),
  ...extra,
});
const shape = (rounds: Round[]) => toSteps(rounds).map((s) => s.moves.map((m) => m.caption).join());

it("steps through a new kind and folds a repeat", () => {
  expect(shape([round("a", ["1", "2"]), round("a", ["3", "4"])])).toEqual(["1", "2", "3,4"]);
});

it("opens a lone repeat that has a short form", () => {
  const rounds = [round("a", ["1"]), round("a", ["look", "write"], { repeat: [move("write")] })];
  expect(shape(rounds)).toEqual(["1", "look", "write"]);
});

it("folds a run of one group into a single step of short forms", () => {
  const cell = (n: string) =>
    round("a", [`look${n}`, `write${n}`], { group: "1", repeat: [move(`write${n}`)] });
  expect(shape([cell("1"), cell("2"), cell("3")])).toEqual(["look1", "write1", "write2,write3"]);
});
