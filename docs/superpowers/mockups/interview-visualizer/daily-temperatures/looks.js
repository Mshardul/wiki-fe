// Three playback looks over the same trace; each returns a paint(frame) function.
window.LOOKS = (() => {
  const { temps } = TRACE;
  const { el, tone } = IV;
  const MIN = 60;
  const MAX = 78;

  function bars(stage) {
    const chart = IV.chart(stage, temps, MIN, MAX);
    const stack = IV.stack(stage, "waiting");
    return (f) => {
      chart.paint(f);
      stack.paint(f.stack, (i) => `d${i} · ${temps[i]}°`, f.compare);
    };
  }

  function onChart(stage) {
    const chart = IV.chart(stage, temps, MIN, MAX);
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "iv-overlay");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    chart.plot.append(svg);
    const x = (i) => ((i + 0.5) / temps.length) * 100;
    const y = (i) => 100 - ((temps[i] - MIN) / (MAX - MIN)) * 100;
    const above = (i) => y(i) - 8;
    const path = (cls, d) => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("class", cls);
      p.setAttribute("d", d);
      svg.append(p);
    };
    return (f) => {
      chart.paint(f);
      svg.replaceChildren();
      chart.plot.querySelectorAll(".iv-jump").forEach((n) => n.remove());
      if (f.stack.length > 1) path("iv-stair", `M ${f.stack.map((i) => `${x(i)} ${y(i)}`).join(" L ")}`);
      f.answers.forEach((wait, j) => {
        if (!wait) return;
        const k = j + wait;
        const peak = Math.min(above(j), above(k)) - 12;
        const fresh = f.solved.includes(j);
        path(`iv-arc${fresh ? " is-new" : ""}`, `M ${x(j)} ${above(j)} Q ${(x(j) + x(k)) / 2} ${peak} ${x(k)} ${above(k)}`);
        if (!fresh) return;
        const tag = el("span", "iv-jump", `+${wait}`);
        tag.style.left = `${(x(j) + x(k)) / 2}%`;
        tag.style.top = `${Math.max(peak + 6, 2)}%`;
        chart.plot.append(tag);
      });
    };
  }

  function duel(stage) {
    const wrap = el("div", "iv-duel-wrap");
    const strip = el("div", "iv-chips");
    const arena = el("div", "iv-duel");
    const waiting = el("div", "iv-chips");
    const answers = el("div", "iv-chips");
    wrap.append(strip, arena, el("div", "iv-label", "waiting stack (top on right)"), waiting, el("div", "iv-label", "days waited"), answers);
    stage.append(wrap);
    const face = (cls, label, i) => {
      const box = el("div", `iv-face ${cls}`);
      box.append(el("span", "iv-label", label), el("strong", "", i === undefined ? "–" : `${temps[i]}°`), el("span", "", i === undefined ? "nobody" : `day ${i}`));
      return box;
    };
    return (f) => {
      strip.replaceChildren(...temps.map((t, i) => el("span", `iv-chip ${tone(f, i)}`, `${t}°`)));
      const solved = f.solved[0];
      const left = solved ?? f.compare ?? [...f.stack].reverse().find((i) => i !== f.day);
      const today = f.day < 0 ? undefined : f.day;
      const sign = left === undefined || today === undefined ? "" : temps[today] > temps[left] ? "<" : "≥";
      arena.replaceChildren(face(solved === undefined ? "s-wait" : "s-done", "waiting before today", left), el("span", "iv-sign", sign), face("s-now", "today", today));
      waiting.replaceChildren(...(f.stack.length ? f.stack.map((i) => el("span", "iv-chip s-wait", `d${i} ${temps[i]}°`)) : [el("span", "iv-chip s-idle", "empty")]));
      answers.replaceChildren(...temps.map((_, i) => el("span", `iv-chip ${f.answers[i] === undefined ? "s-idle" : "s-done"}`, f.answers[i] ?? "·")));
    };
  }

  // Quick-read looks: any mix of today's line, marks on bars and a stack lane.
  const quick = ({ line, marks, lane }) => (stage) => {
    const chart = IV.chart(stage, temps, MIN, MAX);
    const height = (i) => ((temps[i] - MIN) / (MAX - MIN)) * 100;
    if (marks) chart.box.classList.add("no-answers");
    const rule = line && chart.plot.appendChild(el("div", "iv-line"));
    const tags = marks && chart.cells.map((bar) => bar.appendChild(el("span", "iv-mark")));
    let blocks;
    if (lane) {
      const row = el("div", "iv-lane");
      blocks = temps.map((t, i) => {
        const block = el("div", "iv-block", `${t}°`);
        block.style.height = `${30 + height(i) * 0.7}%`;
        return row.appendChild(block);
      });
      chart.days.after(row);
    }
    return (f) => {
      chart.paint(f);
      if (rule) {
        rule.style.opacity = f.day < 0 ? 0 : 1;
        if (f.day >= 0) rule.style.bottom = `${height(f.day)}%`;
        chart.cells.forEach((bar, i) => bar.classList.toggle("is-beaten", f.stack.includes(i) && i !== f.day && temps[i] < temps[f.day]));
      }
      if (tags) {
        tags.forEach((tag, i) => {
          const wait = f.answers[i];
          tag.textContent = wait === undefined ? (f.stack.includes(i) ? "?" : "") : wait ? `+${wait}` : "0";
          tag.className = `iv-mark${f.solved.includes(i) ? " is-new" : ""}`;
        });
      }
      if (blocks) {
        blocks.forEach((block, i) => {
          block.classList.toggle("is-on", f.stack.includes(i));
          block.classList.toggle("is-top", f.stack[f.stack.length - 1] === i);
        });
      }
    };
  };

  const entry = (i) => `d${i} · ${temps[i]}°`;
  const split = (stage) =>
    IV.split(stage, {
      values: temps,
      min: MIN,
      max: MAX,
      entry,
      incoming: (f) => (f.day >= 0 && !f.stack.includes(f.day) ? entry(f.day) : ""),
      leaving: (i, f) => `d${i} waited ${f.answers[i]}`,
    });

  return {
    s: split,
    a: bars,
    b: onChart,
    c: duel,
    e: quick({ line: true }),
    f: quick({ marks: true }),
    g: quick({ lane: true }),
    h: quick({ line: true, marks: true, lane: true }),
  };
})();
