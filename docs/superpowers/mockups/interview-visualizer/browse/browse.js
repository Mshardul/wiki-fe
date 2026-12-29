// Two ways in: pattern to question, and question to pattern.
(() => {
  const { el } = IV;
  const slug = (text) => text.toLowerCase().replace(/['()]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  const patterns = BROWSE.patterns.map(([name, variants]) => {
    const of = (num) => ({ num, title: BROWSE.titles[num], pattern: name, id: slug(name) });
    const groups = variants.map(([variant, nums]) => ({ variant, questions: nums.map((n) => ({ ...of(n), variant })) }));
    return { name, id: slug(name), groups, questions: groups.flatMap((g) => g.questions) };
  });
  const all = patterns.flatMap((p) => p.questions).sort((a, b) => a.num - b.num);
  const state = { view: IV.params.get("view") || "pattern", open: IV.params.get("pattern"), text: "" };
  const list = document.getElementById("list");
  const search = document.getElementById("search");

  const ready = (questions) => questions.filter((q) => BROWSE.built[q.num]).length;
  const count = (questions) => `${ready(questions)}/${questions.length} ready`;

  function row(q, showPattern) {
    const built = BROWSE.built[q.num];
    const item = el("div", `iv-row-q${built ? "" : " is-soon"}`);
    const name = el(built ? "a" : "span", "iv-row-name", q.title);
    if (built) name.href = built.page;
    const lc = el("a", "iv-link", `LC-${q.num} ↗`);
    lc.href = `https://leetcode.com/problems/${slug(q.title)}/`;
    lc.target = "_blank";
    lc.rel = "noopener noreferrer";
    const text = el("div", "iv-row-text");
    text.append(name);
    if (showPattern) {
      const to = el("button", "iv-row-pattern", `→ ${q.pattern} · ${q.variant}${built ? ` · “${built.clue}”` : ""}`);
      to.type = "button";
      to.onclick = () => ((state.view = "pattern"), (state.open = q.id), (state.text = search.value = ""), render());
      text.append(to);
    }
    item.append(text, lc);
    return item;
  }

  function body(p) {
    const box = el("div", "iv-group-body");
    for (const g of p.groups) box.append(el("div", "iv-label", g.variant), ...g.questions.map((q) => row(q)));
    return box;
  }

  function byPattern() {
    const wrap = el("div", "iv-tiles");
    for (const p of patterns) {
      const open = state.open === p.id;
      const card = el("section", `iv-group${open ? " is-open" : ""}${ready(p.questions) ? "" : " is-none"}`);
      const head = el("button", "iv-group-head");
      head.type = "button";
      head.setAttribute("aria-expanded", String(open));
      const art = el("div", "iv-thumb");
      art.innerHTML = `<svg viewBox="0 0 120 66" role="img" aria-label="${p.name}: ${HINTS[p.id]}">${THUMBS[p.id]}</svg>`;
      head.append(el("strong", "", p.name), art, el("span", "iv-hint", HINTS[p.id]), el("span", ready(p.questions) ? "iv-ready" : "", count(p.questions)));
      head.onclick = () => ((state.open = open ? null : p.id), render());
      card.append(head);
      if (open) card.append(body(p));
      wrap.append(card);
    }
    return wrap;
  }

  function byQuestion(items) {
    const wrap = el("div", "iv-groups iv-card iv-compact");
    wrap.append(...items.map((q) => row(q, true)));
    if (!items.length) wrap.append(el("p", "", "No problem matches."));
    return wrap;
  }

  function segment(id, key, options) {
    document.getElementById(id).replaceChildren(
      ...options.map(([value, label]) => {
        const b = el("button", state[key] === value ? "is-on" : "", label);
        b.type = "button";
        b.onclick = () => ((state[key] = value), render());
        return b;
      }),
    );
  }

  function remember() {
    const query = new URLSearchParams(IV.params);
    query.set("view", state.view);
    if (state.open) query.set("pattern", state.open);
    else query.delete("pattern");
    history.replaceState(null, "", `?${query}`);
    sessionStorage.setItem("iv-browse", `?${query}`);
  }

  function render() {
    remember();
    segment("views", "view", [["pattern", "By pattern"], ["question", "By question"]]);
    const found = all.filter((q) => `${q.num} lc-${q.num} ${q.title} ${q.pattern} ${q.variant} ${BROWSE.built[q.num]?.clue ?? ""}`.toLowerCase().includes(state.text));
    list.replaceChildren(state.text || state.view === "question" ? byQuestion(found) : byPattern());
  }

  search.oninput = () => ((state.text = search.value.trim().toLowerCase()), render());
  render();
  document.querySelector(".iv-group.is-open")?.scrollIntoView({ block: "center" });
})();
