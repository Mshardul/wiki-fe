import { PATTERNS } from "@/lib/interview/catalog";
import { QUESTIONS } from "@/lib/interview/registry";
import { THUMBS } from "@/lib/interview/thumbs";
import type { PatternId } from "@/lib/interview/types";
import { QuestionRow } from "./QuestionList";

interface PatternTilesProps {
  open: PatternId | null;
  onToggle: (id: PatternId | null) => void;
}

export function PatternTiles({ open, onToggle }: PatternTilesProps) {
  return (
    <div className="iv-tiles">
      {PATTERNS.map((pattern) => {
        const nums = pattern.variants.flatMap((v) => v.problems);
        const ready = nums.filter((n) => QUESTIONS.some((q) => q.num === n)).length;
        const isOpen = open === pattern.id;
        return (
          <section
            key={pattern.id}
            className={`iv-group${isOpen ? " is-open" : ""}${ready ? "" : " is-none"}`}
          >
            <button
              type="button"
              className="iv-group-head"
              aria-expanded={isOpen}
              onClick={() => onToggle(isOpen ? null : pattern.id)}
            >
              <strong>{pattern.name}</strong>
              <div className="iv-thumb">
                <svg
                  viewBox="0 0 120 66"
                  role="img"
                  aria-label={`${pattern.name}: ${pattern.hint}`}
                  // Trusted, checked-in SVG.
                  dangerouslySetInnerHTML={{ __html: THUMBS[pattern.id] }}
                />
              </div>
              <span className="iv-hint">{pattern.hint}</span>
              <span className={ready ? "iv-ready" : ""}>
                {ready}/{nums.length} ready
              </span>
            </button>
            {isOpen && (
              <div className="iv-group-body">
                {pattern.variants.map((variant) => (
                  <div key={variant.name} className="iv-variant">
                    <div className="iv-label">{variant.name}</div>
                    {variant.problems.map((num) => (
                      <QuestionRow key={num} num={num} />
                    ))}
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
