// Real run of the monotonic stack; a round whose shape was already seen is collapsed.
window.TRACE = (() => {
  const temps = [73, 74, 75, 71, 69, 72, 76, 73];
  const stack = [];
  const answers = [];
  const seen = new Set();
  const rounds = [];
  const frame = (day, extra) => ({ day, stack: [...stack], answers: [...answers], compare: undefined, solved: [], ...extra });
  const days = (n) => `${n} day${n === 1 ? "" : "s"}`;

  temps.forEach((t, day) => {
    const parts = [];
    const solved = [];
    const top = () => stack[stack.length - 1];
    if (!stack.length) {
      parts.push({ line: 0, text: `Day ${day} is ${t}°. Nobody is waiting yet.`, frame: frame(day) });
    } else {
      const answer = t > temps[top()] ? "Yes." : "No.";
      parts.push({ line: 0, text: `Day ${day} is ${t}°. Warmer than ${temps[top()]}° on top? ${answer}`, frame: frame(day, { compare: top() }) });
    }
    while (stack.length && t > temps[top()]) {
      const j = stack.pop();
      answers[j] = day - j;
      solved.push(j);
      const more = stack.length ? ` Next top is ${temps[top()]}°: ${t > temps[top()] ? "also beaten." : "not beaten."}` : " Stack is empty.";
      parts.push({ line: 1, text: `Day ${j} waited ${days(day - j)}.${more}`, frame: frame(day, { solved: [j], compare: stack.length ? top() : undefined }) });
    }
    stack.push(day);
    parts.push({ line: 2, text: `Day ${day} now waits for a warmer day.`, frame: frame(day) });

    const shape = day === 0 ? "first" : `pops-${solved.length}`;
    if (!seen.has(shape)) rounds.push(...parts);
    else {
      const summary = solved.length
        ? `Day ${day} (${t}°) answers ${solved.map((j) => `day ${j}`).join(" and ")}, then waits.`
        : `Day ${day} (${t}°) is not warmer, so it just waits.`;
      rounds.push({ line: 2, text: `Same move: ${summary}`, frame: frame(day, { solved }), parts });
    }
    seen.add(shape);
  });

  while (stack.length) {
    const j = stack.pop();
    answers[j] = 0;
    rounds.push({ line: 3, text: `No warmer day left for day ${j}: it gets 0.`, frame: frame(-1, { solved: [j] }) });
  }
  // Short captions for the quick-read looks.
  const short = (step) => {
    const { day, solved, stack: waiting, compare } = step.frame;
    if (day < 0) return `No warmer day for ${temps[solved[0]]}° → 0`;
    if (solved.length) return solved.map((j) => `${temps[day]}° beats ${temps[j]}° → +${day - j}`).join(" · ");
    if (compare !== undefined) return `${temps[day]}° vs ${temps[compare]}°: ${temps[day] > temps[compare] ? "warmer" : "not warmer"}`;
    return waiting.includes(day) ? `${temps[day]}° waits` : `${temps[day]}° arrives`;
  };
  for (const step of rounds.flatMap((r) => [r, ...(r.parts || [])])) step.short = short(step);
  return { temps, rounds };
})();
