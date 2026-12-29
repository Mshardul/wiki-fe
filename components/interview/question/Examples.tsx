"use client";

import { useCallback, useRef, useState } from "react";
import type { BarScale, Example } from "@/lib/interview/types";
import { useArrowKeys } from "../hooks/useArrowKeys";
import { Rich } from "../Rich";
import { BarsView } from "../views/BarsView";
import { WordsView } from "../views/WordsView";

function Picture({ picture, scale }: { picture: Example["picture"]; scale: BarScale | null }) {
  if (picture.kind === "words") return <WordsView words={picture.words} />;
  if (!scale) return null;
  const { values, answers, pair } = picture;
  const lit = new Set<number>([...pair, ...answers.flatMap((a, i) => (a === null ? [] : [i]))]);
  return (
    <BarsView
      values={values}
      min={Math.min(scale.min, ...values.map((v) => v - 10))}
      max={Math.max(...values) + 3}
      unit={scale.unit}
      answerLabel={scale.answerLabel}
      tones={values.map((_, i) => (lit.has(i) ? "now" : "idle"))}
      answers={values.map((_, i) => answers[i] ?? null)}
      fresh={[...lit]}
      links={[pair]}
      blank="?"
    />
  );
}

interface ExamplesProps {
  examples: Example[];
  scale: BarScale | null;
  active: boolean;
}

export function Examples({ examples, scale, active }: ExamplesProps) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  const show = useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(examples.length - 1, i));
      setAt(next);
      const node = track.current;
      node?.scrollTo?.({ left: next * node.clientWidth, behavior: "smooth" });
    },
    [examples.length],
  );
  const left = useCallback(() => show(at - 1), [show, at]);
  const right = useCallback(() => show(at + 1), [show, at]);
  useArrowKeys(active, left, right);

  return (
    <>
      <div
        ref={track}
        className="iv-track"
        data-own-swipe
        onScroll={(e) => {
          const { scrollLeft, clientWidth } = e.currentTarget;
          if (clientWidth) setAt(Math.round(scrollLeft / clientWidth));
        }}
      >
        {examples.map((example) => (
          <div key={example.input} className="iv-slide">
            <div className="iv-card iv-io">
              in&nbsp; {example.input}
              <br />
              out {example.output}
            </div>
            <div className="iv-card iv-picture">
              <Picture picture={example.picture} scale={scale} />
            </div>
            <div className="iv-card iv-say">
              <p>
                <Rich text={example.text} as="strong" />
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="iv-dots">
        {examples.map((example, i) => (
          <button
            key={example.input}
            type="button"
            className={i === at ? "is-on" : ""}
            aria-label={`Example ${i + 1}`}
            aria-current={i === at}
            onClick={() => show(i)}
          />
        ))}
      </div>
    </>
  );
}
