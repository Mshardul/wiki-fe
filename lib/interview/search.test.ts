import { searchProblems } from "./search";

it("matches number, clue words, pattern and variant", () => {
  expect(searchProblems("739")).toEqual([739]);
  expect(searchProblems("LC-901")).toEqual([901]);
  expect(searchProblems("warmer")).toEqual([739]);
  expect(searchProblems("monotonic")).toEqual([739, 901]);
  expect(searchProblems("drop old")).toEqual([933]);
  expect(searchProblems("zzz")).toEqual([]);
});
