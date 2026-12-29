import Link from "next/link";
import { PATTERNS, PROBLEMS } from "@/lib/interview/catalog";
import { QUESTIONS } from "@/lib/interview/registry";
import type { PatternId } from "@/lib/interview/types";

interface RowProps {
  num: number;
  onPattern?: (id: PatternId) => void;
}

export function QuestionRow({ num, onPattern }: RowProps) {
  const problem = PROBLEMS.get(num);
  if (!problem) return null;
  const built = QUESTIONS.find((q) => q.num === num);
  const pattern = PATTERNS.find((p) => p.id === problem.pattern);
  return (
    <div className={`iv-row-q${built ? "" : " is-soon"}`}>
      <div className="iv-row-text">
        {built ? (
          <Link className="iv-row-name" href={`/interview/${built.slug}/`}>
            {problem.title}
          </Link>
        ) : (
          <span className="iv-row-name">{problem.title}</span>
        )}
        {onPattern && (
          <button
            type="button"
            className="iv-row-pattern"
            onClick={() => onPattern(problem.pattern)}
          >
            → {pattern?.name} · {problem.variant}
            {built ? ` · “${built.clueWords}”` : ""}
          </button>
        )}
      </div>
      <a className="iv-link" href={problem.url} target="_blank" rel="noopener noreferrer">
        LC-{num} ↗
      </a>
    </div>
  );
}

export function QuestionList({
  nums,
  onPattern,
}: {
  nums: number[];
  onPattern: RowProps["onPattern"];
}) {
  return (
    <div className="iv-groups iv-card iv-compact">
      {nums.map((num) => (
        <QuestionRow key={num} num={num} onPattern={onPattern} />
      ))}
      {!nums.length && <p>No problem matches.</p>}
    </div>
  );
}
