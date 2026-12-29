// One small picture per pattern; tones: n untouched, a current, w waiting, g answer.
window.THUMBS = (() => {
  const box = (x, y, w, h, t = "n", label = "") => `<rect class="t-${t}" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>${label === "" ? "" : text(x + w / 2, y + h / 2, label)}`;
  const dot = (x, y, t = "n", label = "") => `<circle class="t-${t}" cx="${x}" cy="${y}" r="7"/>${label === "" ? "" : text(x, y, label)}`;
  const text = (x, y, s, cls = "") => `<text class="${cls}" x="${x}" y="${y}">${s}</text>`;
  const line = (d, t = "n") => `<path class="l-${t}" d="${d}"/>`;
  const arrow = (x1, y1, x2, y2, t = "a") => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const tip = (d) => `${(x2 - 5 * Math.cos(a + d)).toFixed(1)} ${(y2 - 5 * Math.sin(a + d)).toFixed(1)}`;
    return line(`M${x1} ${y1}L${x2} ${y2}M${tip(0.5)}L${x2} ${y2}L${tip(-0.5)}`, t);
  };
  const cells = (y, tones, labels = [], x = 12, w = 16) => tones.split("").map((t, i) => box(x + i * (w + 0.5), y, w - 1, 14, t, labels[i] ?? "")).join("");
  const bars = (heights, tones, x = 14, w = 14) => heights.map((h, i) => box(x + i * (w + 2), 58 - h, w, h, tones[i])).join("");
  const tree = (tones, extra = "") =>
    line("M60 12L36 32M60 12L84 32M36 32L22 52M36 32L48 52M84 32L98 52") + extra +
    [[60, 12], [36, 32], [84, 32], [22, 52], [48, 52], [98, 52]].map(([x, y], i) => dot(x, y, tones[i])).join("");

  return {
    "two-pointers": cells(26, "annnnw") + arrow(19, 8, 40, 22) + arrow(101, 8, 80, 22, "w"),
    "sliding-window": cells(26, "nnaaan") + box(43, 21, 52, 24, "f") + arrow(52, 54, 88, 54),
    "prefix-sum": cells(10, "nnnnn", [2, 1, 3, 1, 2], 18, 17) + cells(40, "ggggg", [2, 3, 6, 7, 9], 18, 17) + arrow(26, 25, 26, 38),
    "one-pass-keep-best": bars([22, 30, 44, 26, 34, 18], "nngnan") + text(62, 8, "best", "c-g") + arrow(12, 62, 104, 62),
    math: box(10, 12, 100, 12, "n") + box(10, 40, 60, 12, "n") + [0, 1, 2, 3, 4].map((i) => box(10 + i * 20, 12, 19, 12, "g")).join("") + [0, 1, 2].map((i) => box(10 + i * 20, 40, 19, 12, "g")).join("") + text(92, 46, "gcd", "c-g"),
    "hash-map-and-set": box(8, 24, 24, 16, "a", "7?") + arrow(36, 32, 60, 32) + [4, 24, 44].map((y, i) => box(66, y, 46, 16, i === 1 ? "g" : "n", ["3", "7 ✓", "9"][i])).join(""),
    stack: line("M40 14V60H80V14") + box(44, 46, 32, 11, "w") + box(44, 33, 32, 11, "w") + box(44, 20, 32, 11, "a") + arrow(14, 8, 40, 20) + arrow(80, 20, 106, 8, "g"),
    "monotonic-stack": bars([36, 28, 20, 48], "wwwa") + line("M76 8Q50 -2 24 18", "g") + arrow(30, 13, 22, 20, "g") + line("M6 14H92", "a"),
    queue: line("M22 18H98M22 46H98") + [0, 1, 2, 3].map((i) => box(28 + i * 17, 24, 15, 16, i ? "w" : "g")).join("") + arrow(116, 32, 101, 32) + arrow(19, 32, 4, 32, "g"),
    "linked-list": [0, 1, 2, 3, 4].map((i) => dot(14 + i * 23, 32, i === 2 ? "a" : i === 4 ? "w" : "n") + (i < 4 ? arrow(22 + i * 23, 32, 29 + i * 23, 32, "n") : "")).join("") + text(60, 12, "slow", "c-a") + text(104, 52, "fast", "c-w"),
    "tree-dfs": tree("aananw".replace("w", "n"), line("M60 12L36 32L48 52", "a")) + arrow(68, 58, 58, 44),
    "tree-bfs": line("M60 12L36 32M60 12L84 32M36 32L22 52M36 32L48 52M84 32L98 52") + dot(60, 12, "g", "1") + dot(36, 32, "a", "2") + dot(84, 32, "a", "2") + dot(22, 52, "w", "3") + dot(48, 52, "w", "3") + dot(98, 52, "w", "3") + arrow(8, 8, 8, 58),
    "binary-search-tree": tree("anwnnn") + text(60, 12, "8") + text(36, 32, "3") + text(84, 32, "10") + text(34, 14, "&lt;", "c-a") + text(86, 14, "&gt;", "c-w"),
    "graph-traversal": line("M24 32L52 14M24 32L52 50M52 14L84 24M52 50L84 24M84 24L104 48") + dot(24, 32, "g") + dot(52, 14, "a") + dot(52, 50, "a") + dot(84, 24, "w") + dot(104, 48, "n") + `<circle class="l-g" cx="24" cy="32" r="13"/>`,
    heap: tree("gnnnnn") + text(60, 12, "1") + text(36, 32, "3") + text(84, 32, "5") + text(92, 8, "min", "c-g"),
    "binary-search": cells(26, "nnnagg") + `<rect class="fade" x="11" y="24" width="50" height="18"/>` + arrow(69, 8, 69, 23) + text(36, 54, "drop half"),
    greedy: bars([44, 20, 36, 16, 30], "gngng") + [21, 53, 85].map((x, i) => text(x, [8, 16, 22][i], "✓", "c-g")).join("") + arrow(12, 62, 104, 62),
    backtracking: line("M60 10L30 32M60 10L60 32M60 10L90 32M30 32L18 54M30 32L42 54") + dot(60, 10) + dot(30, 32, "a") + dot(60, 32) + dot(90, 32) + dot(18, 54, "g") + dot(42, 54) + text(42, 54, "✕", "c-w") + arrow(14, 44, 22, 30, "w"),
    "1d-dp": cells(36, "ggaann".slice(0, 6), [1, 1, 2, 3], 12, 16) + line("M20 34Q36 8 52 34", "a") + line("M36 34Q44 20 52 34", "a") + arrow(49, 28, 52, 35),
    "2d-dp": box(30, 4, 26, 24, "w") + box(64, 4, 26, 24, "w") + box(30, 38, 26, 24, "w") + box(64, 38, 26, 24, "a", "?") + arrow(50, 24, 68, 42) + arrow(77, 24, 77, 40) + arrow(50, 50, 66, 50),
    "bit-manipulation": [["1", "0", "1", "1"], ["1", "0", "0", "1"], ["0", "0", "1", "0"]].map((row, r) => row.map((b, c) => box(32 + c * 17, 4 + r * 20, 15, 15, r === 2 ? (b === "1" ? "g" : "n") : b === "1" ? "a" : "n", b)).join("")).join("") + text(20, 32, "⊕"),
    trie: line("M60 10V28M60 28L40 50M60 28L80 50") + dot(60, 10, "a", "c") + dot(60, 28, "a", "a") + dot(40, 50, "g", "t") + dot(80, 50, "g", "r"),
  };
})();
window.HINTS = {
  "two-pointers": "move two indexes",
  "sliding-window": "grow and shrink a range",
  "prefix-sum": "keep running totals",
  "one-pass-keep-best": "scan once, remember",
  math: "number property",
  "hash-map-and-set": "look up instantly",
  stack: "last in, first out",
  "monotonic-stack": "next bigger or smaller",
  queue: "first in, first out",
  "linked-list": "move and relink nodes",
  "tree-dfs": "go deep, then back",
  "tree-bfs": "one level at a time",
  "binary-search-tree": "smaller left, bigger right",
  "graph-traversal": "visit neighbours once",
  heap: "best item on top",
  "binary-search": "halve the range",
  greedy: "take the best now",
  backtracking: "try, undo, try next",
  "1d-dp": "build on last answers",
  "2d-dp": "fill a table",
  "bit-manipulation": "work on bits",
  trie: "shared prefixes",
};
