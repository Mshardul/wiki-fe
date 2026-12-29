// Question and takeaway parts, shared by the separate screens and the one-page view.
window.CONTENT = {
  // One entry per platform or list this problem appears on.
  links: [{ label: "LC-739", url: "https://leetcode.com/problems/daily-temperatures/" }],
  question: `<main class="iv-prose">
      <div class="iv-card">
        <p>For each day, how many days until a <mark>warmer</mark> one? <mark>Next</mark> warmer only. None means 0.</p>
      </div>
      <div class="iv-card iv-io">in&nbsp; [73,74,75,71,69,72,76,73]<br>out [ 1, 1, 4, 2, 1, 1, 0, 0]</div>
      <div class="iv-card iv-point s-now">
        <div class="iv-label">Spot it</div>
        <p>"Next greater" for every element → <strong>monotonic stack</strong>.</p>
      </div>
      <div class="iv-card iv-point s-wait">
        <div class="iv-label">Why it fits</div>
        <p>Unanswered days wait in a stack. A warm day settles the latest ones first.</p>
      </div>
    </main>`,
  lines: ["While today is warmer than the top:", "    pop it: wait = today − its day", "Push today", "End: days left on the stack get 0"],
  points: [
    ["s-wait", "Keep", "Stack of days still waiting, temperatures falling toward the top."],
    ["s-done", "When", "Today beats the top: pop it, answer = today − that day."],
    ["s-now", "Cost", "Each day is pushed and popped once: O(n)."],
  ],
};
