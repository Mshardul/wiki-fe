import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { getEntryQuery } from "@/lib/storage/interview-entry";
import { EntryPage } from "./EntryPage";

afterEach(() => {
  history.replaceState(null, "", "/");
  sessionStorage.clear();
});

it("restores the open tile from the URL and dims empty ones", async () => {
  history.replaceState(null, "", "?view=pattern&pattern=monotonic-stack");
  const { container } = render(<EntryPage />);
  await waitFor(() => expect(container.querySelector(".iv-group.is-open")).toBeTruthy());
  const open = container.querySelector(".iv-group.is-open");
  expect(open?.textContent).toContain("Daily Temperatures");
  expect(open?.className).not.toContain("is-none");
  expect(container.querySelectorAll(".iv-group.is-none")).toHaveLength(20);
});

it("ignores junk in the URL", async () => {
  history.replaceState(null, "", "?view=junk&pattern=nope");
  const { container } = render(<EntryPage />);
  await waitFor(() => expect(getEntryQuery()).toBe("?view=pattern"));
  expect(container.querySelector(".iv-group.is-open")).toBeNull();
});

it("lists by number, searches, and saves the view", () => {
  const { container } = render(<EntryPage />);
  fireEvent.click(screen.getByRole("button", { name: "By question" }));
  expect(container.querySelectorAll(".iv-row-q")).toHaveLength(75);
  expect(container.querySelector(".iv-row-q")?.textContent).toContain("LC-11");
  expect(getEntryQuery()).toBe("?view=question");
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "warmer" } });
  expect(container.querySelectorAll(".iv-row-q")).toHaveLength(1);
});
