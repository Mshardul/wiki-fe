import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PATTERNS } from "@/lib/interview/catalog";
import { dailyTemperatures } from "@/lib/interview/questions/daily-temperatures/content";
import { editDistance } from "@/lib/interview/questions/edit-distance/content";
import { AskPanel } from "./AskPanel";
import { QuestionHeader } from "./QuestionHeader";
import { QuestionPager } from "./QuestionPager";
import { SolvePanel } from "./SolvePanel";
import { TakeawayCard } from "./TakeawayCard";

afterEach(() => history.replaceState(null, "", "/"));

it("folds links past two behind +N", () => {
  const links = [1, 2, 3, 4].map((n) => ({ label: `L${n}`, url: `https://x/${n}`, list: "x" }));
  const { container } = render(
    <QuestionHeader title="T" links={links} tag="Question" backHref="/interview/" />,
  );
  const more = screen.getByRole("button", { name: "+2" });
  expect(container.querySelector(".iv-pop-menu.is-open")).toBeNull();
  fireEvent.click(more);
  expect(container.querySelector(".iv-pop-menu.is-open")?.textContent).toContain("L4");
});

it("hides the pattern until asked and changes examples", () => {
  const { container } = render(<AskPanel question={dailyTemperatures} active />);
  const sheet = container.querySelector<HTMLElement>(".iv-sheet");
  expect(sheet?.hidden).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Show pattern" }));
  expect(sheet?.hidden).toBe(false);
  const second = screen.getByRole("button", { name: "Example 2" });
  fireEvent.click(second);
  expect(second.className).toBe("is-on");
  fireEvent.keyDown(document.body, { key: "ArrowLeft" });
  expect(second.className).toBe("");
});

it("steps through the solution by button and arrow key", () => {
  const { container } = render(
    <SolvePanel question={dailyTemperatures} initial={0} reduced={false} active />,
  );
  const caption = () => container.querySelector(".iv-caption span")?.textContent;
  expect(caption()).toBe("73° arrives");
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(caption()).toBe("73° waits");
  fireEvent.keyDown(document.body, { key: "ArrowRight" });
  expect(caption()).toBe("74° vs 73°: warmer");
  expect(location.search).toBe("?step=2");
});

it("draws a table question and offers each move on a replay step", () => {
  vi.useFakeTimers();
  const { container } = render(
    <SolvePanel question={editDistance} initial={5} reduced={false} active />,
  );
  expect(container.querySelector(".iv-table")).toBeTruthy();
  act(() => {
    vi.advanceTimersByTime(100);
  });
  fireEvent.click(screen.getByRole("button", { name: "each move" }));
  expect(screen.getAllByRole("button", { name: /^Step / })).toHaveLength(29);
  vi.useRealTimers();
});

it("shows the ten-second card with neighbours", () => {
  const pattern = PATTERNS.find((p) => p.id === "monotonic-stack");
  if (!pattern) throw new Error("pattern missing");
  render(
    <TakeawayCard
      question={dailyTemperatures}
      title="Daily Temperatures"
      pattern={pattern}
      prev={{ slug: "edit-distance", title: "Edit Distance" }}
      next={{ slug: "stock-span", title: "Online Stock Span" }}
    />,
  );
  expect(screen.getByRole("link", { name: /Stock Span/ }).getAttribute("href")).toContain(
    "/interview/stock-span",
  );
  expect(screen.getByText(dailyTemperatures.card.cost)).toBeTruthy();
});

it("falls back to step one for a junk step in the URL", async () => {
  history.replaceState(null, "", "?step=junk");
  const { container } = render(<QuestionPager slug="daily-temperatures" />);
  await waitFor(() =>
    expect(container.querySelector(".iv-caption span")?.textContent).toBe("73° arrives"),
  );
});
