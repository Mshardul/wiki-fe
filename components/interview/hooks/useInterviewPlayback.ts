"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { openStep } from "@/lib/interview/steps";
import type { Step } from "@/lib/interview/types";

const MOVE_MS = 1100;
const STEP_MS = 1600;

interface Position {
  steps: Step[];
  at: number;
  move: number;
  auto: boolean;
  paused: boolean;
}

const clamp = (i: number, length: number) =>
  Number.isFinite(i) ? Math.max(0, Math.min(length - 1, Math.trunc(i))) : 0;

const lastMove = (s: Position) => (s.steps[s.at]?.moves.length ?? 1) - 1;

// A step's moves always play through once; `auto` carries on to the next step.
const isPlaying = (s: Position) =>
  !s.paused && (s.move < lastMove(s) || (s.auto && s.at < s.steps.length - 1));

const landing = (steps: Step[], at: number): Position => ({
  steps,
  at: clamp(at, steps.length),
  move: 0,
  auto: false,
  paused: false,
});

export function useInterviewPlayback(source: Step[], opts: { initial: number; reduced: boolean }) {
  const flat = useMemo(
    () => (opts.reduced ? source.flatMap((s) => s.moves.map((m) => ({ moves: [m] }))) : source),
    [source, opts.reduced],
  );
  const [pos, setPos] = useState(() => landing(flat, opts.initial));
  const playing = isPlaying(pos);

  useEffect(() => {
    if (!isPlaying(pos)) return;
    const within = pos.move < lastMove(pos);
    const timer = setTimeout(
      () => setPos(within ? { ...pos, move: pos.move + 1 } : { ...pos, at: pos.at + 1, move: 0 }),
      within ? MOVE_MS : STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [pos]);

  const seek = useCallback((i: number) => setPos((s) => landing(s.steps, i)), []);
  const next = useCallback(() => setPos((s) => landing(s.steps, s.at + 1)), []);
  const back = useCallback(() => setPos((s) => landing(s.steps, s.at - 1)), []);
  const pause = useCallback(
    () => setPos((s) => (isPlaying(s) ? { ...s, auto: false, paused: true } : s)),
    [],
  );

  const toggle = useCallback(() => {
    setPos((s) => {
      if (isPlaying(s)) return { ...s, auto: false, paused: true };
      const on = { ...s, auto: true, paused: false };
      if (s.move < lastMove(s)) return { ...on, move: s.move + 1 };
      return { ...on, at: s.at < s.steps.length - 1 ? s.at + 1 : 0, move: 0 };
    });
  }, []);

  const openCurrent = useCallback(() => {
    setPos((s) => ({
      ...landing(openStep(s.steps, s.at), s.at + s.move),
      paused: true,
    }));
  }, []);

  return {
    steps: pos.steps,
    at: pos.at,
    move: pos.move,
    playing,
    canPlay: !opts.reduced,
    seek,
    next,
    back,
    toggle,
    pause,
    openCurrent,
  };
}
