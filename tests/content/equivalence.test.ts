import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normalize } from "./normalize";
import { validateBridges } from "../../lib/content/bridges";

function ref(name: string): unknown {
  return JSON.parse(readFileSync(`tests/content/reference/${name}`, "utf8"));
}

describe("bridges", () => {
  it("bridges validation passes and the file is unchanged", () => {
    const result = validateBridges();
    expect(result.errors).toEqual([]);
    expect(normalize(result.bridges)).toEqual(normalize(ref("bridges.json")));
  });
});
