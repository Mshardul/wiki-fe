import { describe, expect, it, vi } from "vitest";
import { buildBrokenLinks } from "./broken-links";
import type { SearchIndex } from "./search-index";

const FILES: Record<string, string> = {
  "content/demo/b.md": "[self](./b.md) [ok](./a.md#part) [web](https://example.com/x.md)",
  "content/demo/a.md": "[ok](./b.md) [gone](./gone.md) [again](./gone.md#part)",
};

vi.mock("node:fs", () => ({
  readFileSync: (path: string) => {
    const text = FILES[path];
    if (text === undefined) throw new Error("ENOENT");
    return text;
  },
}));

const card = (slug: string, title: string) => ({
  title,
  slug,
  path: `./content/demo/${slug}.md`,
  description: "",
});

const INDEX: SearchIndex = {
  demo: [{ heading: "All", cards: [card("b", "B"), card("a", "A"), card("unwritten", "U")] }],
};

describe("buildBrokenLinks", () => {
  it("reports each unindexed target once, under the source article", () => {
    expect(buildBrokenLinks(INDEX)).toEqual({
      "./content/demo/a.md": [{ title: "A", target: "./content/demo/gone.md" }],
    });
  });
});
