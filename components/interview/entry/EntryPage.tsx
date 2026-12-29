"use client";

import { useEffect, useState } from "react";
import { PATTERNS } from "@/lib/interview/catalog";
import { searchProblems } from "@/lib/interview/search";
import type { PatternId } from "@/lib/interview/types";
import { saveEntryQuery } from "@/lib/storage/interview-entry";
import { useBrowserValue } from "../hooks/useBrowserValue";
import { PatternTiles } from "./PatternTiles";
import { QuestionList } from "./QuestionList";

type View = "pattern" | "question";

const VIEWS: [View, string][] = [
  ["pattern", "By pattern"],
  ["question", "By question"],
];

function fromUrl() {
  const params = new URLSearchParams(location.search);
  return {
    view: params.get("view") === "question" ? ("question" as View) : ("pattern" as View),
    open: PATTERNS.find((p) => p.id === params.get("pattern"))?.id ?? null,
  };
}

export function EntryPage() {
  const initial = useBrowserValue(fromUrl);
  const [chosen, setState] = useState<{ view: View; open: PatternId | null } | null>(null);
  const state = chosen ?? initial;
  const [text, setText] = useState("");
  const view = state?.view ?? "pattern";
  const open = state?.open ?? null;

  useEffect(() => {
    if (!state) return;
    const query = `?view=${state.view}${state.open ? `&pattern=${state.open}` : ""}`;
    history.replaceState(null, "", query);
    saveEntryQuery(query);
  }, [state]);

  const restored = state !== null;
  useEffect(() => {
    if (restored)
      document.querySelector(".iv-group.is-open")?.scrollIntoView?.({ block: "center" });
  }, [restored]);

  const needle = text.trim();
  return (
    <div className="iv-browse">
      <header className="iv-browse-top">
        <h1 className="iv-title">Interview Problems</h1>
        <div className="iv-seg">
          {VIEWS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={view === value ? "is-on" : ""}
              aria-pressed={view === value}
              onClick={() => setState({ view: value, open })}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          className="iv-search"
          type="search"
          placeholder="Number, name, pattern or clue"
          aria-label="Search problems"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </header>
      <main>
        {needle || view === "question" ? (
          <QuestionList
            nums={searchProblems(needle)}
            onPattern={(id) => {
              setText("");
              setState({ view: "pattern", open: id });
            }}
          />
        ) : (
          <PatternTiles open={open} onToggle={(id) => setState({ view, open: id })} />
        )}
      </main>
    </div>
  );
}
