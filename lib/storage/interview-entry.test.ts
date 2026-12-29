import { getEntryQuery, saveEntryQuery } from "./interview-entry";

afterEach(() => sessionStorage.clear());

it("round-trips the entry query and ignores junk", () => {
  expect(getEntryQuery()).toBe("");
  saveEntryQuery("?view=question");
  expect(getEntryQuery()).toBe("?view=question");
  saveEntryQuery("https://example.com");
  expect(getEntryQuery()).toBe("");
});
