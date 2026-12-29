"use client";

import { useState } from "react";
import type { Question } from "@/lib/interview/types";
import { Rich } from "../Rich";
import { Examples } from "./Examples";

export function AskPanel({ question, active }: { question: Question; active: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <main className="iv-ask is-question">
      <div className="iv-ask-left">
        <Examples examples={question.examples} scale={question.picture} active={active} />
        <div className="iv-sheet" hidden={!open}>
          <div className="iv-card iv-point iv-s-now">
            <div className="iv-label">Spot it</div>
            <p>
              <Rich text={question.spotIt} as="strong" />
            </p>
          </div>
          <div className="iv-card iv-point iv-s-wait">
            <div className="iv-label">Why it fits</div>
            <p>{question.whyItFits}</p>
          </div>
        </div>
      </div>
      <div className="iv-ask-right">
        <div className="iv-card iv-statement">
          <p>
            <Rich text={question.statement} as="mark" />
          </p>
        </div>
        <div className="iv-card iv-point iv-s-done">
          <p>
            <span className="iv-label">Size</span> {question.size}.
          </p>
        </div>
        <button type="button" className="iv-btn iv-reveal" onClick={() => setOpen(!open)}>
          {open ? "Hide pattern" : "Show pattern"}
        </button>
      </div>
    </main>
  );
}
