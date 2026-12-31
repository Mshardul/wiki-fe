import { describe, expect, it, vi } from "vitest";
import { buildSearchIndex } from "./search-index";

const INDEX_MD = [
  "# Wiki",
  "",
  "## How to use",
  "| [Skipped](./skipped.md) | never indexed |",
  "",
  "## Basics",
  "| Article | Description |",
  "| --- | --- |",
  "| [Caching](./reading-notes/caching.md) | Keep hot data close |",
  "| [Not an article](https://example.com) | external |",
  "",
  "## Empty",
  "No table here.",
].join("\r\n");

vi.mock("node:fs", () => ({ readFileSync: () => INDEX_MD }));
vi.mock("./verticals", () => ({
  verticalRegistry: () => [{ id: "demo", indexPath: "content/demo/index.md" }],
}));

describe("buildSearchIndex", () => {
  it("turns index table rows into cards, dropping skipped, empty and non-article entries", () => {
    expect(buildSearchIndex()).toEqual({
      demo: [
        {
          heading: "Basics",
          cards: [
            {
              title: "Caching",
              path: "./content/demo/reading-notes/caching.md",
              slug: "caching",
              description: "Keep hot data close",
            },
          ],
        },
      ],
    });
  });
});
