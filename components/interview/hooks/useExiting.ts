"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Keeps removed items around for `ms` so they can animate out.
export function useExiting<T extends { id: number }>(items: T[], ms: number) {
  const [gone, setGone] = useState<T[]>([]);
  const previous = useRef(items);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useLayoutEffect(() => {
    const removed = previous.current.filter((p) => !items.some((i) => i.id === p.id));
    previous.current = items;
    if (!removed.length || !ms) return;
    setGone((list) => [...list.filter((x) => !removed.some((r) => r.id === x.id)), ...removed]);
    timers.current.push(
      setTimeout(() => setGone((list) => list.filter((x) => !removed.includes(x))), ms),
    );
  }, [items, ms]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  return [
    ...items.map((item) => ({ item, leaving: false })),
    ...gone
      .filter((g) => !items.some((i) => i.id === g.id))
      .map((item) => ({ item, leaving: true })),
  ];
}
