// Question and Takeaway screens.
IV.screens = (() => {
  const { el } = IV;
  const card = (cls, html) => {
    const node = el("div", `iv-card ${cls || ""}`);
    node.innerHTML = html;
    return node;
  };
  const words = (list) => `<div class="iv-words">${list.map(([w, tone]) => `<div>${[...w].map((c) => `<span class="${tone || ""}">${c}</span>`).join("")}</div>`).join("<b>↓</b>")}</div>`;

  const DATA = {
    "Daily Temperatures": {
      examples: [
        { values: [73, 74, 75, 71, 69, 72, 76, 73], out: [1, 1, 4, 2, 1, 1, 0, 0], show: [2], pair: [2, 6], text: "75° waits <strong>4</strong> days, until 76°." },
        { values: [70, 70, 75], out: [2, 1, 0], show: [0], pair: [0, 2], text: "Equal is not warmer: day 0 waits <strong>2</strong>." },
      ],
      ask: "For each day, how many days until a <mark>warmer</mark> one? None means 0.",
      values: [73, 74, 75, 71, 69, 72, 76, 73],
      min: 60,
      unit: "°",
      label: "days waited",
      out: [1, 1, 4, 2, 1, 1, 0, 0],
      example: { from: 2, to: 6, text: "75° waits <strong>4</strong> days, until 76°." },
      limits: ["up to 100,000 days", "checking every later day is too slow"],
    },
    "Online Stock Span": {
      examples: [
        { values: [100, 80, 60, 70, 60, 75, 75, 85], out: [1, 1, 1, 2, 1, 4, 5, 7], show: [5], pair: [2, 5], text: "At 75 the span is <strong>4</strong>: 60, 70, 60, 75." },
        { values: [50, 50, 50], out: [1, 2, 3], show: [2], pair: [0, 2], text: "Equal prices count: third day spans <strong>3</strong>." },
      ],
      ask: "Prices arrive one by one. How many <mark>days in a row</mark>, ending today, were <mark>≤ today</mark>?",
      values: [100, 80, 60, 70, 60, 75, 75, 85],
      min: 40,
      unit: "",
      label: "span",
      out: [1, 1, 1, 2, 1, 4, 5, 7],
      example: { from: 2, to: 5, text: "At 75 the span is <strong>4</strong>: 60, 70, 60, 75." },
      limits: ["up to 10,000 calls", "walking back day by day is too slow"],
    },
    "Edit Distance": {
      examples: [
        { from: "spam", to: "pale", out: 3, steps: ["spam", "pam", "pal", "pale"], text: "delete s, m → l, insert e = <strong>3</strong>" },
        { from: "cat", to: "cats", out: 1, steps: ["cat", "cats"], text: "One insert = <strong>1</strong>" },
        { from: "ab", to: "", out: 2, steps: ["ab", "b", ""], text: "Empty target: delete every letter = <strong>2</strong>" },
      ],
      ask: "Turn one word into another with the <mark>fewest</mark> edits: insert, delete or replace one letter.",
      word: { plain: [["spam"], ["pale"]], steps: [["spam"], ["pam"], ["pal"], ["pale"]], text: "delete s, m → l, insert e = <strong>3</strong>" },
      limits: ["words up to 500 letters", "trying every edit order is too slow"],
    },
  };

  // Bars of the input, with arrows between the given pairs.
  function picture(root, d, { answers, pairs = [], lit = [] }) {
    const box = el("div", "iv-card iv-picture");
    root.append(box);
    const max = Math.max(...d.values) + 3;
    const view = IV.chart(box, d.values, d.min, max, { unit: d.unit, answersLabel: d.label });
    view.cells.forEach((bar, i) => (bar.className = `iv-bar ${lit.includes(i) ? "s-now" : "s-idle"}`));
    view.box.querySelectorAll(".is-answer span").forEach((s, i) => {
      s.textContent = answers[i] ?? "?";
      s.className = lit.includes(i) && answers[i] !== undefined ? "is-set is-new" : answers[i] === undefined ? "" : "is-set";
    });
    if (!pairs.length) return;
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "iv-overlay");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    const x = (i) => ((i + 0.5) / d.values.length) * 100;
    const y = (i) => 100 - ((d.values[i] - d.min) / (max - d.min)) * 100 - 9;
    for (const [a, b] of pairs) {
      const path = document.createElementNS(NS, "path");
      path.setAttribute("class", "iv-arc is-new");
      path.setAttribute("d", `M ${x(a)} ${y(a)} Q ${(x(a) + x(b)) / 2} ${Math.min(y(a), y(b)) - 22} ${x(b)} ${y(b)}`);
      svg.append(path);
    }
    view.plot.append(svg);
  }

  // One slide per example: input and output, the picture with one answer worked, one line.
  function slide(track, d, e) {
    const page = el("div", "iv-slide");
    track.append(page);
    const list = (v) => `[${v.join(",")}]`;
    const io = e.values ? `in&nbsp; ${list(e.values)}<br>out ${list(e.out)}` : `in&nbsp; "${e.from}" → "${e.to}"<br>out ${e.out}`;
    page.append(card("iv-io", io));
    if (e.values) {
      const answers = [];
      for (const i of e.show) answers[i] = e.out[i];
      const min = Math.min(d.min, ...e.values.map((v) => v - 10));
      picture(page, { ...d, values: e.values, min }, { answers, pairs: [e.pair], lit: [...new Set([...e.pair, ...e.show])] });
    } else page.append(card("iv-picture", words(e.steps.map((w) => [w || "∅"]))));
    page.append(card("iv-say", `<p>${e.text}</p>`));
  }

  function question(screen, title, reveal) {
    const d = DATA[title];
    const main = el("main", "iv-ask is-question");
    screen.append(main);
    const track = el("div", "iv-track");
    for (const e of d.examples) slide(track, d, e);
    const dots = el("div", "iv-dots");
    let at = 0;
    const show = (i) => track.scrollTo({ left: Math.max(0, Math.min(d.examples.length - 1, i)) * track.clientWidth, behavior: "smooth" });
    const marks = d.examples.map((_, i) => {
      const dot = el("button", "");
      dot.type = "button";
      dot.setAttribute("aria-label", `Example ${i + 1}`);
      dot.onclick = () => show(i);
      return dots.appendChild(dot);
    });
    const mark = () => {
      at = Math.round(track.scrollLeft / track.clientWidth) || 0;
      marks.forEach((dot, i) => dot.classList.toggle("is-on", i === at));
    };
    track.onscroll = mark;
    mark();
    // Arrow keys change the example while this screen is in view.
    let seen = true;
    new IntersectionObserver(([entry]) => (seen = entry.intersectionRatio >= 0.5), { threshold: [0, 0.5, 1] }).observe(screen);
    document.addEventListener("keydown", (e) => {
      if (seen && e.key === "ArrowRight") show(at + 1);
      if (seen && e.key === "ArrowLeft") show(at - 1);
    });
    const size = card("iv-point s-done", `<p><span class="iv-label">Size</span> ${d.limits[0]}: ${d.limits[1]}.</p>`);
    // The pattern opens as a sheet over the example, so nothing is resized.
    const [toggle, ...cards] = reveal;
    const sheet = el("div", "iv-sheet");
    for (const c of cards) (c.hidden = false), sheet.append(c);
    sheet.hidden = true;
    toggle.onclick = () => {
      sheet.hidden = !sheet.hidden;
      toggle.textContent = sheet.hidden ? "Show pattern" : "Hide pattern";
    };
    const left = el("div", "iv-ask-left");
    const right = el("div", "iv-ask-right");
    left.append(track, dots, sheet);
    right.append(card("iv-statement", `<p>${d.ask}</p>`), size, toggle);
    main.append(left, right);
  }

  const TAKE = {
    "Daily Temperatures": { line: "Warm day settles the latest waiting days first.", cost: "O(n) time · O(n) stack", clue: "“days until a warmer one” → next greater" },
    "Online Stock Span": { line: "Today swallows the spans of every price it beats.", cost: "O(1) per call on average", clue: "“days in a row ≤ today” → previous greater" },
    "Edit Distance": { line: "Each cell picks the cheapest of three smaller pairs.", cost: "O(m·n) time · one row of memory", clue: "“two words, fewest edits” → DP on prefixes" },
  };
  // Previous and next follow the pattern map's order.
  const ORDER = [["daily-temperatures", "Daily Temperatures"], ["stock-span", "Stock Span"], ["edit-distance", "Edit Distance"]];

  // The ten-second card: pattern, picture, one line, cost, clue words, loop lines.
  function takeaway(screen, title, { lines, pattern, tag }) {
    const d = TAKE[title];
    const main = el("main", "iv-ask iv-take");
    screen.append(main);
    const flash = card("iv-grow iv-flash", `<div class="iv-label">${title}</div><h3>${tag}</h3><div class="iv-thumb"><svg viewBox="0 0 120 66" role="img" aria-label="${tag}">${window.THUMBS[pattern]}</svg></div><p>${d.line}</p>`);
    main.append(
      flash,
      card("iv-say", `<p>${d.cost}</p>`),
      card("iv-point iv-chip-row s-now", `<p><span class="iv-label">Spot</span> ${d.clue}</p>`),
      card("iv-chip-row", `<ol class="iv-loop">${lines.map((l) => `<li>${l}</li>`).join("")}</ol>`),
    );
    const at = ORDER.findIndex(([, name]) => title.endsWith(name));
    const nav = el("nav", "iv-nav");
    for (const step of [-1, 1]) {
      const [folder, name] = ORDER[(at + step + ORDER.length) % ORDER.length];
      const a = el("a", "iv-btn", step < 0 ? `‹ ${name}` : `${name} ›`);
      a.href = `../${folder}/page.html?${IV.params}`;
      nav.append(a);
    }
    main.append(nav);
  }

  return { question, takeaway };
})();
