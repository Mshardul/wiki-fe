import { act, render, screen } from "@testing-library/react";
import { BarsView } from "./BarsView";
import { ChoicesView } from "./ChoicesView";
import { StackView } from "./StackView";
import { TableView } from "./TableView";
import { WordsView } from "./WordsView";

afterEach(() => vi.useRealTimers());

it("draws bars with tones, answers and links", () => {
  const { container } = render(
    <BarsView
      values={[1, 2]}
      min={0}
      max={4}
      unit="°"
      answerLabel="waited"
      tones={["now", "idle"]}
      answers={[1, null]}
      fresh={[0]}
      links={[[0, 1]]}
      blank="?"
    />,
  );
  expect(container.querySelectorAll(".iv-bar.iv-s-now")).toHaveLength(1);
  expect(container.querySelector(".is-answer .is-new")?.textContent).toBe("1");
  expect(screen.getByText("?")).toBeTruthy();
  expect(container.querySelectorAll("path")).toHaveLength(1);
});

it("keeps a removed stack item until its exit ends", () => {
  vi.useFakeTimers();
  const view = (items: { id: number; text: string }[]) => (
    <StackView
      label="stack"
      items={items}
      compare={null}
      incoming="new"
      leaving={{ 1: "bye" }}
      animate
    />
  );
  const { container, rerender } = render(view([{ id: 1, text: "one" }]));
  rerender(view([]));
  expect(container.querySelector(".is-leaving")?.textContent).toBe("bye");
  act(() => {
    vi.advanceTimersByTime(900);
  });
  expect(container.querySelector(".is-leaving")).toBeNull();
  expect(screen.getByText("new ↓")).toBeTruthy();
});

it("draws table cells with marks, choices and words", () => {
  const { container } = render(
    <>
      <TableView rows={["∅"]} cols={["∅", "p"]} cells={[[0, null]]} marks={{ "0,0": "done" }} />
      <ChoicesView title="p vs p" choices={[{ name: "keep", value: "0", win: true }]} />
      <WordsView words={["a", ""]} />
    </>,
  );
  expect(container.querySelector(".iv-cell.is-set.iv-s-done")?.textContent).toBe("0");
  expect(container.querySelectorAll(".iv-cell")).toHaveLength(2);
  expect(container.querySelector(".iv-choice.is-win")?.textContent).toBe("keep0");
  expect(screen.getByText("∅", { selector: ".iv-words span" })).toBeTruthy();
});
