// One-page layout for any question: question, solution and takeaway, one screen each.
IV.page = ({ title, tag, pattern, links, question, rounds, stage, words, lines }) => {
  document.title = title;
  const pager = document.getElementById("pager");
  const part = (label, more) => {
    const screen = pager.appendChild(IV.el("section", "iv-screen"));
    IV.header(screen, title, label, links);
    const back = IV.el("a", "iv-back", "‹");
    back.href = `../browse/page.html${sessionStorage.getItem("iv-browse") ?? ""}`;
    back.setAttribute("aria-label", "All problems");
    screen.querySelector(".iv-title").prepend(back);
    if (label === tag) {
      const to = IV.el("a", "iv-tag", `${tag} ›`);
      to.href = `../browse/page.html?pattern=${pattern}`;
      screen.querySelector(".iv-tag").replaceWith(to);
    }
    if (more) screen.append(IV.el("span", "iv-more", "⌄"));
    return screen;
  };
  const split = (screen, sideClass) => {
    const main = IV.el("main", "iv-main");
    const box = IV.el("section", "iv-card iv-stage");
    const side = IV.el("section", `iv-side ${sideClass}`);
    main.append(box, side);
    screen.append(main);
    return { box, side };
  };

  const first = part("Question", true);
  first.insertAdjacentHTML("beforeend", question);
  // Pattern and reason stay hidden until asked for.
  const hidden = [...first.querySelectorAll(".iv-point")];
  const reveal = IV.el("button", "iv-btn iv-reveal", "Show pattern");
  reveal.type = "button";
  reveal.onclick = () => {
    for (const card of hidden) card.hidden = false;
    reveal.remove();
  };
  for (const card of hidden) card.hidden = true;
  hidden[0]?.before(reveal);

  const solution = part(tag, true);
  const play = split(solution, "iv-dock");
  IV.legend(solution, words);
  IV.player(play.side, rounds, stage(play.box), "short", true, { lines });

  const last = part("Takeaway", false);

  // The question and takeaway screens.
  first.querySelector(".iv-prose").remove();
  IV.screens.question(first, title, [reveal, ...hidden]);
  IV.screens.takeaway(last, title, { lines, pattern, tag });
  if (IV.params.get("screen")) pager.scrollTop = pager.children[IV.params.get("screen") - 1]?.offsetTop ?? 0;
};
