import type { CSSProperties } from "react";
import type { Tone } from "@/lib/interview/types";

interface BarsViewProps {
  values: number[];
  min: number;
  max: number;
  unit: string;
  answerLabel: string;
  tones: Tone[];
  answers: (number | null)[];
  fresh?: number[];
  compare?: number | null;
  band?: [number, number] | null;
  links?: [number, number][];
  blank?: string;
}

export function BarsView(props: BarsViewProps) {
  const { values, min, max, unit, tones, answers, fresh = [], compare, band, links = [] } = props;
  const count = values.length;
  const x = (i: number) => ((i + 0.5) / count) * 100;
  const height = (i: number) => (((values[i] as number) - min) / (max - min)) * 100;
  const arc = (a: number, b: number) => {
    const ya = 91 - height(a);
    const yb = 91 - height(b);
    return `M ${x(a)} ${ya} Q ${(x(a) + x(b)) / 2} ${Math.min(ya, yb) - 22} ${x(b)} ${yb}`;
  };
  return (
    <div className="iv-chart" style={{ "--n": count } as CSSProperties}>
      <div className="iv-plot">
        <div className="iv-bars">
          {values.map((value, i) => (
            <div
              key={i}
              className={`iv-bar iv-s-${tones[i] ?? "idle"}${compare === i ? " is-compare" : ""}`}
              style={{ height: `${height(i)}%` }}
            >
              <b>
                {value}
                {unit}
              </b>
            </div>
          ))}
        </div>
        {band !== undefined && (
          <div
            className="iv-band"
            style={
              band
                ? {
                    left: `${(band[0] / count) * 100}%`,
                    width: `${((band[1] - band[0] + 1) / count) * 100}%`,
                  }
                : { opacity: 0 }
            }
          />
        )}
        {links.length > 0 && (
          <svg
            className="iv-overlay"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {links.map(([a, b]) => (
              <path key={`${a}-${b}`} className="iv-arc is-new" d={arc(a, b)} />
            ))}
          </svg>
        )}
      </div>
      <div className="iv-row">
        {values.map((_, i) => (
          <span key={i}>d{i}</span>
        ))}
      </div>
      <div className="iv-label iv-answer-label">{props.answerLabel}</div>
      <div className="iv-row is-answer">
        {values.map((_, i) => {
          const answer = answers[i] ?? null;
          const state = answer === null ? "" : fresh.includes(i) ? "is-set is-new" : "is-set";
          return (
            <span key={i} className={state}>
              {answer ?? props.blank}
            </span>
          );
        })}
      </div>
    </div>
  );
}
