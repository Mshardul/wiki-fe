// Fixed input chosen so one answer path uses delete, keep, replace and insert.
window.CONTENT = {
  links: [{ label: "LC-72", url: "https://leetcode.com/problems/edit-distance/" }],
  question: `<main class="iv-prose">
      <div class="iv-card">
        <p>Turn one word into another with the <mark>fewest</mark> edits: <mark>insert</mark>, <mark>delete</mark> or <mark>replace</mark> one letter.</p>
      </div>
      <div class="iv-card iv-io">in&nbsp; "spam" → "pale"<br>out 3</div>
      <div class="iv-card iv-point s-now">
        <div class="iv-label">Spot it</div>
        <p>Two strings, fewest edits → <strong>DP over both prefixes</strong>.</p>
      </div>
      <div class="iv-card iv-point s-wait">
        <div class="iv-label">Why it fits</div>
        <p>The answer for two prefixes comes from three smaller pairs.</p>
      </div>
    </main>`,
  lines: ["First row and column: count up", "Same letter: copy ↖", "Else 1 + smallest of ↖ ↑ ←", "Walk back from the corner for the edits"],
  points: [
    ["s-wait", "Keep", "dp[i][j] = edits to turn the first i letters into the first j."],
    ["s-done", "When", "Same letter: copy ↖. Else 1 + smallest of ↖ ↑ ←."],
    ["s-now", "Cost", "O(m·n) time; one row of memory is enough."],
  ],
};

window.TRACE = (() => {
  const from = "spam";
  const to = "pale";
  const dp = Array.from({ length: from.length + 1 }, () => Array(to.length + 1));
  const move = dp.map((row) => [...row]);
  const snap = () => dp.map((row) => [...row]);
  const frame = (extra) => ({ values: snap(), marks: {}, title: "", items: [], ...extra });
  const step = (line, short, extra) => ({ line, short, text: short, frame: frame(extra) });
  const rounds = [];

  const edge = (r, c, short, title, name) => {
    dp[r][c] = r + c;
    return step(0, short, { title, items: name ? [{ name, value: "+1", win: true }] : [], marks: { [`${r},${c}`]: { tone: "s-now" } } });
  };
  rounds.push(edge(0, 0, "Nothing → nothing: 0 edits.", "first row"));
  for (let c = 1; c <= to.length; c++) rounds.push(edge(0, c, `Insert ${to[c - 1]} → ${c}.`, "first row", "← insert"));
  const column = [];
  for (let r = 1; r <= from.length; r++) column.push(edge(r, 0, `Delete ${from[r - 1]} → ${r}.`, "first column", "↑ delete"));
  rounds.push({ ...column.at(-1), short: "Same way down: delete each letter.", text: "Same way down: delete each letter.", parts: column });

  const seen = new Set();
  for (let r = 1; r <= from.length; r++) {
    let repeats = [];
    const flush = () => {
      if (repeats.length === 1) rounds.push(...repeats[0]);
      else if (repeats.length) {
        const parts = repeats.map((pair) => pair[1]);
        rounds.push({ ...parts.at(-1), short: `Same moves for ${parts.length} cells.`, text: `Same moves for ${parts.length} cells.`, parts });
      }
      repeats = [];
    };
    for (let c = 1; c <= to.length; c++) {
      const a = from[r - 1];
      const b = to[c - 1];
      const same = a === b;
      const options = [
        { key: same ? "keep" : "replace", name: same ? "↖ keep" : "↖ replace", at: [r - 1, c - 1], cost: dp[r - 1][c - 1] + (same ? 0 : 1) },
        { key: "delete", name: "↑ delete", at: [r - 1, c], cost: dp[r - 1][c] + 1 },
        { key: "insert", name: "← insert", at: [r, c - 1], cost: dp[r][c - 1] + 1 },
      ];
      const best = same ? options[0] : options.reduce((x, y) => (y.cost < x.cost ? y : x));
      const title = `${a} vs ${b}`;
      const items = (lit) => options.map((o) => ({ name: o.name, value: o.cost, win: lit && o === best }));
      const marks = (lit) => {
        const out = { [`${r},${c}`]: { tone: "s-now" } };
        for (const o of options) out[o.at] = { tone: lit && o === best ? "s-done" : "s-wait" };
        return out;
      };
      const look = step(same ? 1 : 2, `${a} vs ${b}: ${same ? "same letter" : "different"}.`, { title, items: items(false), marks: marks(false) });
      dp[r][c] = best.cost;
      move[r][c] = best.key;
      const write = step(same ? 1 : 2, `${title}: ${best.key} → ${best.cost}`, { title, items: items(true), marks: marks(true) });
      if (seen.has(best.key)) repeats.push([look, write]);
      else {
        flush();
        rounds.push(look, write);
        seen.add(best.key);
      }
    }
    flush();
  }

  // Walk back from the corner to read off the actual edits.
  const path = {};
  const edits = [];
  let word = from;
  let r = from.length;
  let c = to.length;
  path[`${r},${c}`] = { tone: "s-done" };
  const list = () => edits.map((e) => ({ name: e.name, value: e.word, win: e.cost }));
  while (r || c) {
    const key = r && c ? move[r][c] : r ? "delete" : "insert";
    const a = from[r - 1];
    const b = to[c - 1];
    let name;
    if (key === "insert") (word = word.slice(0, r) + b + word.slice(r)), (name = `insert ${b}`), c--;
    else if (key === "delete") (word = word.slice(0, r - 1) + word.slice(r)), (name = `delete ${a}`), r--;
    else {
      if (key === "replace") word = word.slice(0, r - 1) + b + word.slice(r);
      name = key === "keep" ? `keep ${a}` : `${a} → ${b}`;
      r--;
      c--;
    }
    path[`${r},${c}`] = { tone: "s-done" };
    edits.push({ name, word, cost: key !== "keep" });
    rounds.push(step(3, `Walk back: ${name}.`, { title: `${from} → ${to}`, items: list().slice(-4), marks: { ...path } }));
  }
  const total = dp[from.length][to.length];
  const final = frame({ title: `${total} edits`, items: list().filter((e) => e.win), marks: path });
  return { from, to, rounds, final };
})();

window.STAGE = (stage) => {
  stage.classList.add("is-split");
  const grid = IV.table(stage, ["∅", ...TRACE.from], ["∅", ...TRACE.to]);
  const moves = IV.choices(stage);
  return (f) => {
    grid(f.values, f.marks);
    moves(f.title, f.items);
  };
};
