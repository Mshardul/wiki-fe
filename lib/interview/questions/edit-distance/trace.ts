import type { Choice, Move, Round, TableState, Tone } from "../../types";

export const FROM = "spam";
export const TO = "pale";

type Key = "keep" | "replace" | "delete" | "insert";

export function rounds(): Round[] {
  const rows = ["∅", ...FROM];
  const cols = ["∅", ...TO];
  const dp: (number | null)[][] = rows.map(() => cols.map(() => null));
  const from: Key[][] = rows.map(() => cols.map(() => "keep"));
  const value = (r: number, c: number) => dp[r]?.[c] as number;
  const set = (r: number, c: number, v: number) => {
    (dp[r] as (number | null)[])[c] = v;
  };
  const state = (
    choicesTitle: string,
    choices: Choice[],
    marks: Record<string, Tone>,
  ): TableState => ({
    kind: "table",
    rows,
    cols,
    cells: dp.map((row) => [...row]),
    marks,
    choicesTitle,
    choices,
  });
  const edge = (r: number, c: number, caption: string, title: string, name?: string): Move => {
    set(r, c, r + c);
    const choices = name ? [{ name, value: "+1", win: true }] : [];
    return { line: 0, caption, state: state(title, choices, { [`${r},${c}`]: "now" }) };
  };

  const first = [edge(0, 0, "Nothing → nothing: 0 edits.", "first row")];
  for (let c = 1; c <= TO.length; c++)
    first.push(edge(0, c, `Insert ${TO[c - 1]} → ${c}.`, "first row", "← insert"));
  const column: Move[] = [];
  for (let r = 1; r <= FROM.length; r++)
    column.push(edge(r, 0, `Delete ${FROM[r - 1]} → ${r}.`, "first column", "↑ delete"));
  const out: Round[] = [
    { kind: "edge", moves: first },
    { kind: "edge", group: "edge", moves: column },
  ];

  for (let r = 1; r <= FROM.length; r++) {
    for (let c = 1; c <= TO.length; c++) {
      const a = FROM[r - 1];
      const b = TO[c - 1];
      const same = a === b;
      const options: { key: Key; name: string; at: string; cost: number }[] = [
        {
          key: same ? "keep" : "replace",
          name: same ? "↖ keep" : "↖ replace",
          at: `${r - 1},${c - 1}`,
          cost: value(r - 1, c - 1) + (same ? 0 : 1),
        },
        { key: "delete", name: "↑ delete", at: `${r - 1},${c}`, cost: value(r - 1, c) + 1 },
        { key: "insert", name: "← insert", at: `${r},${c - 1}`, cost: value(r, c - 1) + 1 },
      ];
      const best = options.reduce((x, y) => (!same && y.cost < x.cost ? y : x));
      const title = `${a} vs ${b}`;
      const choices = (lit: boolean) =>
        options.map((o) => ({ name: o.name, value: String(o.cost), win: lit && o === best }));
      const marks = (lit: boolean): Record<string, Tone> => ({
        [`${r},${c}`]: "now",
        ...Object.fromEntries(options.map((o) => [o.at, lit && o === best ? "done" : "wait"])),
      });
      const line = same ? 1 : 2;
      const look: Move = {
        line,
        caption: `${title}: ${same ? "same letter" : "different"}.`,
        state: state(title, choices(false), marks(false)),
      };
      set(r, c, best.cost);
      (from[r] as Key[])[c] = best.key;
      const write: Move = {
        line,
        caption: `${title}: ${best.key} → ${best.cost}`,
        state: state(title, choices(true), marks(true)),
      };
      out.push({ kind: best.key, group: String(r), moves: [look, write], repeat: [write] });
    }
  }

  // Walk back from the corner to read off the actual edits.
  let word = FROM;
  let r = FROM.length;
  let c = TO.length;
  const path: Record<string, Tone> = { [`${r},${c}`]: "done" };
  const edits: Choice[] = [];
  const walk: Move[] = [];
  while (r || c) {
    const key: Key = r && c ? (from[r]?.[c] as Key) : r ? "delete" : "insert";
    const a = FROM[r - 1];
    const b = TO[c - 1];
    let name: string;
    if (key === "insert") {
      word = word.slice(0, r) + b + word.slice(r);
      name = `insert ${b}`;
      c--;
    } else if (key === "delete") {
      word = word.slice(0, r - 1) + word.slice(r);
      name = `delete ${a}`;
      r--;
    } else {
      if (key === "replace") word = word.slice(0, r - 1) + b + word.slice(r);
      name = key === "keep" ? `keep ${a}` : `${a} → ${b}`;
      r--;
      c--;
    }
    path[`${r},${c}`] = "done";
    edits.push({ name, value: word, win: key !== "keep" });
    walk.push({
      line: 3,
      caption: `Walk back: ${name}.`,
      state: state(`${FROM} → ${TO}`, edits.slice(-4), { ...path }),
    });
  }
  out.push({ kind: "walk", moves: walk });
  return out;
}
