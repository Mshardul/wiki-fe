import { act, renderHook } from "@testing-library/react";
import type { Move, Step } from "@/lib/interview/types";
import { useInterviewPlayback } from "./useInterviewPlayback";

const move = (caption: string): Move => ({
  caption,
  line: 0,
  state: { kind: "table", rows: [], cols: [], cells: [], marks: {}, choicesTitle: "", choices: [] },
});
const steps: Step[] = [
  { moves: [move("a")] },
  { moves: [move("b"), move("c"), move("d")] },
  { moves: [move("e")] },
];

const mount = (initial = 0, reduced = false) =>
  renderHook(() => useInterviewPlayback(steps, { initial, reduced }));
const tick = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it("starts paused on a clamped step", () => {
  expect(mount(99).result.current.at).toBe(2);
  expect(mount(Number.NaN).result.current.at).toBe(0);
  const { result } = mount();
  tick(5000);
  expect([result.current.at, result.current.playing]).toEqual([0, false]);
});

it("plays a replay step through once on arrival", () => {
  const { result } = mount();
  act(() => {
    result.current.next();
  });
  expect(result.current.playing).toBe(true);
  tick(1100);
  tick(1100);
  expect([result.current.at, result.current.move, result.current.playing]).toEqual([1, 2, false]);
  tick(5000);
  expect(result.current.at).toBe(1);
});

it("plays to the end and restarts from there", () => {
  const { result } = mount();
  act(() => {
    result.current.toggle();
  });
  expect([result.current.at, result.current.playing]).toEqual([1, true]);
  tick(1100);
  tick(1100);
  tick(1600);
  expect([result.current.at, result.current.playing]).toEqual([2, false]);
  act(() => {
    result.current.toggle();
  });
  expect(result.current.at).toBe(0);
});

it("freezes on pause and resumes from the next move", () => {
  const { result } = mount(1);
  tick(1100);
  act(() => {
    result.current.pause();
  });
  tick(5000);
  expect([result.current.move, result.current.playing]).toEqual([1, false]);
  act(() => {
    result.current.toggle();
  });
  expect(result.current.move).toBe(2);
});

it("opens a replay step and stays on the shown move", () => {
  const { result } = mount(1);
  tick(1100);
  act(() => {
    result.current.openCurrent();
  });
  expect(result.current.steps).toHaveLength(5);
  expect(result.current.steps[result.current.at]?.moves[0]?.caption).toBe("c");
  expect(result.current.playing).toBe(false);
});

it("is fully opened and has no play under reduced motion", () => {
  const { result } = mount(0, true);
  expect(result.current.steps).toHaveLength(5);
  expect(result.current.canPlay).toBe(false);
});
