import type { Choice } from "@/lib/interview/types";

export function ChoicesView({ title, choices }: { title: string; choices: Choice[] }) {
  return (
    <div className="iv-choices">
      <div className="iv-label">{title}</div>
      {choices.map((choice, i) => (
        <div key={i} className={`iv-choice${choice.win ? " is-win" : ""}`}>
          <span>{choice.name}</span>
          <strong>{choice.value}</strong>
        </div>
      ))}
    </div>
  );
}
