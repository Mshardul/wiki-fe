import { KEYS } from "./keys";

// Session scoped: the entry view should survive Back, not a new visit.
export function getEntryQuery(): string {
  try {
    const saved = sessionStorage.getItem(KEYS.interviewEntry) ?? "";
    return saved.startsWith("?") ? saved : "";
  } catch {
    return "";
  }
}

export function saveEntryQuery(query: string): void {
  try {
    sessionStorage.setItem(KEYS.interviewEntry, query);
  } catch {
    // Storage can be blocked; Back then returns to the default view.
  }
}
