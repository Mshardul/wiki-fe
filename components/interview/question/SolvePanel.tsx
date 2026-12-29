"use client";

import { useEffect, useMemo } from "react";
import type { Question, ViewState } from "@/lib/interview/types";
import { useArrowKeys } from "../hooks/useArrowKeys";
import { useInterviewPlayback } from "../hooks/useInterviewPlayback";
import { BarsView } from "../views/BarsView";
import { ChoicesView } from "../views/ChoicesView";
import { StackView } from "../views/StackView";
import { TableView } from "../views/TableView";
import { LoopLines } from "./LoopLines";
import { PlaybackControls } from "./PlaybackControls";

function Stage({
  state,
  question,
  animate,
}: {
  state: ViewState;
  question: Question;
  animate: boolean;
}) {
  if (state.kind === "table")
    return (
      <>
        <TableView {...state} />
        <ChoicesView title={state.choicesTitle} choices={state.choices} />
      </>
    );
  const scale = question.picture;
  if (!scale) return null;
  const inStack = new Set(state.stack.map((item) => item.id));
  return (
    <>
      <BarsView
        {...scale}
        values={state.values}
        tones={state.values.map((_, i) =>
          state.current === i
            ? "now"
            : inStack.has(i)
              ? "wait"
              : state.answers[i] !== null
                ? "done"
                : "idle",
        )}
        answers={state.answers}
        fresh={state.solved}
        compare={state.compare}
        band={state.band}
      />
      <StackView
        label="stack"
        items={state.stack.map((item) => ({ id: item.id, text: item.label }))}
        compare={state.compare}
        incoming={state.incoming}
        leaving={state.leaving}
        animate={animate}
      />
    </>
  );
}

interface SolvePanelProps {
  question: Question;
  initial: number;
  reduced: boolean;
  active: boolean;
}

export function SolvePanel({ question, initial, reduced, active }: SolvePanelProps) {
  const source = useMemo(() => question.steps(), [question]);
  const play = useInterviewPlayback(source, { initial, reduced });
  const { at, pause, back, next } = play;
  const step = play.steps[at];
  const move = step?.moves[play.move] ?? step?.moves[0];

  useEffect(() => {
    if (!active) pause();
  }, [active, pause]);
  useArrowKeys(active, back, next);
  useEffect(() => {
    history.replaceState(null, "", `?step=${at}`);
  }, [at]);

  if (!step || !move) return null;
  return (
    <main className="iv-main">
      <section className="iv-card iv-stage is-split">
        <Stage state={move.state} question={question} animate={!reduced} />
      </section>
      <section className="iv-side iv-dock">
        <LoopLines lines={question.loopLines} current={move.line} />
        <div className="iv-card iv-caption" aria-live="polite">
          <span>{move.caption}</span>
          {step.moves.length > 1 && (
            <button type="button" className="iv-each" onClick={play.openCurrent}>
              each move
            </button>
          )}
        </div>
        <PlaybackControls
          steps={play.steps}
          at={at}
          playing={play.playing}
          canPlay={play.canPlay}
          onSeek={play.seek}
          onBack={back}
          onNext={next}
          onToggle={play.toggle}
        />
      </section>
    </main>
  );
}
