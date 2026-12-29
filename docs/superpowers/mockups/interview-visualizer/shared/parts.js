// Reusable mockup components; classic script so pages open by double-click.
window.IV = (() => {
  const params = new URLSearchParams(location.search);
  document.documentElement.dataset.theme = params.get("theme") === "light" ? "light" : "dark";

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const link = (page) => `${page}?${params}`;

  // Title, then problem links and pattern tag; links past the second sit behind "+N".
  const SHOWN = 2;
  function header(root, title, tag, links = []) {
    const bar = el("header", "iv-header");
    const top = el("div", "iv-head-row");
    top.append(el("h1", "iv-title", title));
    const sub = el("div", "iv-head-row");
    const list = el("div", "iv-links");
    const anchor = ({ label, url }) => {
      const a = el("a", "iv-link", `${label} ↗`);
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      return a;
    };
    list.append(...links.slice(0, SHOWN).map(anchor));
    if (links.length > SHOWN) {
      const more = el("button", "iv-link", `+${links.length - SHOWN}`);
      const menu = el("div", "iv-pop-menu");
      more.type = "button";
      more.setAttribute("aria-expanded", "false");
      more.onclick = () => more.setAttribute("aria-expanded", String(menu.classList.toggle("is-open")));
      menu.append(...links.slice(SHOWN).map(anchor));
      list.append(more, menu);
    }
    sub.append(list, el("span", "iv-tag", tag));
    bar.append(top, sub);
    root.append(bar);
  }

  function nav(root, items) {
    const bar = el("nav", "iv-nav");
    for (const [label, page] of items) {
      const a = el("a", "iv-btn", label);
      a.href = link(page);
      bar.append(a);
    }
    root.append(bar);
  }

  // Legend stays hidden behind a "?" button in the header.
  const TONES = ["--accent", "--color-warning", "--color-success", "--text-muted"];
  function legend(root, words = ["today", "waiting", "answered", "not seen"]) {
    const box = el("div", "iv-legend");
    for (const [i, label] of words.entries()) {
      const item = el("span");
      const dot = el("i");
      dot.style.background = `var(${TONES[i]})`;
      item.append(dot, label);
      box.append(item);
    }
    const help = el("button", "iv-help", "?");
    help.type = "button";
    help.setAttribute("aria-label", "Colour legend");
    help.setAttribute("aria-expanded", "false");
    help.onclick = () => help.setAttribute("aria-expanded", String(box.classList.toggle("is-open")));
    const bar = root.querySelector(".iv-header");
    bar.querySelector(".iv-head-row").append(help);
    bar.append(box);
  }

  // Bars with values on top, day numbers and an answer row underneath.
  function chart(root, values, min, max, { unit = "°", answersLabel = "days waited" } = {}) {
    const box = el("div", "iv-chart");
    box.style.setProperty("--n", values.length);
    const plot = el("div", "iv-plot");
    const bars = el("div", "iv-bars");
    const cells = values.map((v) => {
      const bar = el("div", "iv-bar s-idle");
      bar.style.height = `${((v - min) / (max - min)) * 100}%`;
      bar.append(el("b", "", `${v}${unit}`));
      bars.append(bar);
      return bar;
    });
    plot.append(bars);
    const days = el("div", "iv-row");
    values.forEach((_, i) => days.append(el("span", "", `d${i}`)));
    const answers = el("div", "iv-row is-answer");
    const slots = values.map(() => answers.appendChild(el("span")));
    box.append(plot, days, el("div", "iv-label iv-answer-label", answersLabel), answers);
    root.append(box);
    return {
      plot,
      box,
      days,
      cells,
      paint(f) {
        cells.forEach((bar, i) => {
          bar.className = `iv-bar ${tone(f, i)}${f.compare === i ? " is-compare" : ""}`;
        });
        slots.forEach((s, i) => {
          s.textContent = f.answers[i] ?? "";
          s.className = f.answers[i] === undefined ? "" : f.solved.includes(i) ? "is-set is-new" : "is-set";
        });
      },
    };
  }

  const tone = (f, i) => (f.day === i ? "s-now" : f.stack.includes(i) ? "s-wait" : f.answers[i] !== undefined ? "s-done" : "s-idle");

  // Vertical stack; items keep their element so push and pop animate.
  function stack(root, label) {
    const box = el("div", "iv-stack");
    const body = el("div", "iv-stack-body");
    box.append(el("div", "iv-label", label), body);
    root.append(box);
    const live = new Map();
    return {
      paint(ids, text, compare, leaving) {
        for (const [id, node] of live) {
          if (ids.includes(id)) continue;
          live.delete(id);
          if (leaving) node.textContent = leaving(id);
          node.classList.add("is-leaving");
          setTimeout(() => node.remove(), leaving ? 900 : 450);
        }
        for (const id of ids) {
          if (!live.has(id)) {
            const node = el("div", "iv-item", text(id));
            body.append(node);
            live.set(id, node);
          }
          live.get(id).classList.toggle("is-compare", compare === id);
        }
      },
    };
  }

  // Chart plus a real stack: side by side when wide, one above the other when tall.
  function split(stage, { values, min, max, unit, answersLabel, entry, incoming, leaving, band }) {
    stage.classList.add("is-split");
    const view = chart(stage, values, min, max, { unit, answersLabel });
    const pile = stack(stage, "stack");
    const column = stage.querySelector(".iv-stack");
    const chip = el("div", "iv-incoming");
    column.insertBefore(chip, column.querySelector(".iv-stack-body"));
    const window_ = band && view.plot.appendChild(el("div", "iv-band"));
    return (f) => {
      view.paint(f);
      const text = incoming(f);
      chip.textContent = text ? `${text} ↓` : "";
      chip.classList.toggle("is-on", Boolean(text));
      pile.paint(f.stack, (i) => entry(i, f), f.compare, (i) => leaving(i, f));
      if (!window_) return;
      const range = band(f);
      window_.style.opacity = range ? 1 : 0;
      if (range) {
        window_.style.left = `${(range[0] / values.length) * 100}%`;
        window_.style.width = `${((range[1] - range[0] + 1) / values.length) * 100}%`;
      }
    };
  }

  // DP table with a letter per row and column; cells carry a tone and a small tag.
  function table(root, rows, cols) {
    const box = el("div", "iv-table");
    box.style.gridTemplateColumns = `24px repeat(${cols.length}, 1fr)`;
    box.style.gridTemplateRows = `24px repeat(${rows.length}, 1fr)`;
    box.append(el("span"), ...cols.map((c) => el("span", "iv-head", c)));
    const cells = rows.map((r) => {
      box.append(el("span", "iv-head", r));
      return cols.map(() => box.appendChild(el("div", "iv-cell")));
    });
    root.append(box);
    return (values, marks = {}) => {
      cells.forEach((row, r) =>
        row.forEach((cell, c) => {
          const mark = marks[`${r},${c}`];
          cell.textContent = values[r][c] ?? "";
          cell.className = `iv-cell${values[r][c] === undefined ? "" : " is-set"}${mark ? ` ${mark.tone}` : ""}`;
          if (mark?.tag) cell.append(el("small", "", mark.tag));
        }),
      );
    };
  }

  // The candidate moves for one cell, with the winner lit.
  function choices(root) {
    const box = el("div", "iv-choices");
    root.append(box);
    return (title, items) => {
      box.replaceChildren(
        el("div", "iv-label", title),
        ...items.map(({ name, value, win }) => {
          const row = el("div", `iv-choice${win ? " is-win" : ""}`);
          row.append(el("span", "", name), el("strong", "", value));
          return row;
        }),
      );
    };
  }

  // Playback over steps; a repeated round is one step that replays its moves and can be opened.
  function player(root, rounds, paint, key = "text", replay = false, { lines = [] } = {}) {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const steps = still ? rounds.flatMap((r) => r.parts || [r]) : rounds.slice();
    const MOVE = 1100;
    const screen = root.closest(".iv-screen");
    let at = 0;
    let sub = 0;
    let timer;
    let auto = false;
    let seen = true;

    const loop = el("ol", "iv-loop");
    const rows = lines.map((text) => loop.appendChild(el("li", "", text)));
    const caption = el("div", "iv-card iv-caption");
    const words = el("span");
    const open = el("button", "iv-each", "each move");
    open.type = "button";
    caption.append(words, open);
    const controls = el("div", "iv-controls");
    const ticks = el("div", "iv-ticks");
    const buttons = el("div", "iv-buttons");
    const button = (label, cls, fn) => {
      const b = el("button", `iv-btn ${cls}`, label);
      b.type = "button";
      b.onclick = fn;
      return buttons.appendChild(b);
    };
    const moves = () => (replay && steps[at].parts) || [steps[at]];
    const pause = () => {
      clearTimeout(timer);
      timer = undefined;
      auto = false;
    };

    // Draws the current move, then queues the next move or the next step.
    function run() {
      clearTimeout(timer);
      timer = undefined;
      const list = moves();
      if (sub < list.length - 1) timer = setTimeout(() => (sub++, run()), MOVE);
      else if (auto && at < steps.length - 1) timer = setTimeout(() => (at++, (sub = 0), run()), 1600);
      else auto = false;
      render();
    }
    const go = (i) => {
      pause();
      at = Math.max(0, Math.min(steps.length - 1, i));
      sub = 0;
      run();
    };

    const back = button("‹", "", () => go(at - 1));
    const play = button("▶", "", () => {
      if (timer) {
        pause();
        return render();
      }
      auto = true;
      if (sub < moves().length - 1) sub++;
      else if (at < steps.length - 1) (at++, (sub = 0));
      else (at = 0), (sub = 0);
      run();
    });
    const next = button("›", "is-primary", () => go(at + 1));
    play.hidden = still;
    open.onclick = () => {
      const from = sub;
      pause();
      steps.splice(at, 1, ...steps[at].parts);
      at += from;
      sub = 0;
      run();
    };
    back.setAttribute("aria-label", "Back");
    next.setAttribute("aria-label", "Next");
    controls.append(ticks, buttons);

    if (rows.length) {
      screen.classList.add("iv-solve");
      root.append(loop, caption, controls);
    } else root.append(caption, controls);

    function render() {
      const step = steps[at];
      const move = moves()[sub];
      paint(move.frame);
      words.textContent = move[key] || move.text;
      open.hidden = !step.parts;
      rows.forEach((row, i) => row.classList.toggle("is-now", i === move.line));
      back.disabled = at === 0;
      next.disabled = at === steps.length - 1;
      play.textContent = timer ? "❚❚" : "▶";
      play.setAttribute("aria-label", timer ? "Pause" : "Play");
      ticks.replaceChildren(
        ...steps.map((s, i) => {
          const t = el("button", `iv-tick${s.parts ? " is-group" : ""}${i < at ? " is-past" : ""}${i === at ? " is-now" : ""}`);
          t.type = "button";
          t.setAttribute("aria-label", `Step ${i + 1}`);
          t.onclick = () => go(i);
          return t;
        }),
      );
    }
    // Keys and playback belong to the solution only while it is in view.
    new IntersectionObserver(
      ([entry]) => {
        seen = entry.intersectionRatio >= 0.5;
        if (!seen && timer) {
          pause();
          render();
        }
      },
      { threshold: [0, 0.5, 1] },
    ).observe(screen || root);
    document.addEventListener("keydown", (e) => {
      if (!seen) return;
      if (e.key === "ArrowRight") next.click();
      if (e.key === "ArrowLeft") back.click();
    });
    window.addEventListener("message", (e) => {
      if (e.data === "next") next.click();
      if (e.data === "back") back.click();
      if (e.data === "restart") go(0);
    });
    go(Number(params.get("step")) || 0);
  }

  return { params, el, link, header, nav, legend, chart, stack, split, table, choices, player, tone };
})();
