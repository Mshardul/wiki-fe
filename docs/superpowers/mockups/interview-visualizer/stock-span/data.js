// Fixed input chosen for a tie (75, 75) and long pop runs; the trace is a real run.
window.CONTENT = {
  links: [{ label: "LC-901", url: "https://leetcode.com/problems/online-stock-span/" }],
  question: `<main class="iv-prose">
      <div class="iv-card">
        <p>Prices arrive <mark>one day at a time</mark>. Today's span: how many <mark>days in a row</mark>, ending today, had a price <mark>≤ today's</mark>.</p>
      </div>
      <div class="iv-card iv-io">in&nbsp; [100,80,60,70,60,75,75,85]<br>out [  1, 1, 1, 2, 1, 4, 5, 7]</div>
      <div class="iv-card iv-point s-now">
        <div class="iv-label">Spot it</div>
        <p>"How far back until something bigger" → <strong>monotonic stack</strong>.</p>
      </div>
      <div class="iv-card iv-point s-wait">
        <div class="iv-label">Why it fits</div>
        <p>A price that today beats never matters again. Take its span and drop it.</p>
      </div>
    </main>`,
  lines: ["Today's span starts at 1", "While top price ≤ today's:", "    pop it and add its span", "Push today's price and span"],
  points: [
    ["s-wait", "Keep", "Stack of (price, span), prices falling toward the top."],
    ["s-done", "When", "Top ≤ today: pop it and add its span to today's."],
    ["s-now", "Cost", "Each price is pushed and popped once: O(1) per day on average."],
  ],
};

window.TRACE = (() => {
  const prices = [100, 80, 60, 70, 60, 75, 75, 85];
  const stack = [];
  const answers = [];
  const seen = new Set();
  const rounds = [];
  const top = () => stack[stack.length - 1];

  prices.forEach((price, day) => {
    let span = 1;
    const parts = [];
    const add = (line, short, solved = []) =>
      parts.push({ line, short, text: short, frame: { day, span, stack: [...stack], answers: [...answers], compare: stack.length && top() !== day ? top() : undefined, solved } });
    const beats = () => stack.length && prices[top()] <= price;
    const verdict = () => (!stack.length ? "Stack empty." : beats() ? `${prices[top()]} ≤ ${price}: pop.` : `${prices[top()]} is higher: stop.`);
    add(0, `${price} arrives, span 1. ${verdict()}`);
    let pops = 0;
    while (beats()) {
      const j = stack.pop();
      span += answers[j];
      pops += 1;
      add(2, `Take ${prices[j]}'s ${answers[j]} → span ${span}. ${verdict()}`);
    }
    stack.push(day);
    answers[day] = span;
    add(3, `Push ${price} with span ${span}.`, [day]);

    const shape = day === 0 ? "first" : `pops-${pops}`;
    if (!seen.has(shape)) rounds.push(...parts);
    else rounds.push({ ...parts.at(-1), short: `Same move: ${price} gets span ${span}.`, text: `Same move: ${price} gets span ${span}.`, parts });
    seen.add(shape);
  });
  return { prices, rounds };
})();

window.STAGE = (stage) => {
  const { prices } = TRACE;
  const waiting = (f) => !f.stack.includes(f.day);
  return IV.split(stage, {
    values: prices,
    min: 40,
    max: 106,
    unit: "",
    answersLabel: "span",
    entry: (i, f) => `${prices[i]} · span ${f.answers[i]}`,
    incoming: (f) => (waiting(f) ? `${prices[f.day]} · span ${f.span}` : ""),
    leaving: (i, f) => `+${f.answers[i]} to today`,
    band: (f) => [f.day - f.span + 1, f.day],
  });
};
