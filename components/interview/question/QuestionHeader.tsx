"use client";

import Link from "next/link";
import { useState } from "react";
import type { Question } from "@/lib/interview/types";

const SHOWN = 2;
const TONES = ["now", "wait", "done", "idle"] as const;

interface QuestionHeaderProps {
  title: string;
  links: Question["links"];
  tag: string;
  backHref: string;
  tagHref?: string;
  legend?: Question["legend"];
}

function External({ label, url }: { label: string; url: string }) {
  return (
    <a className="iv-link" href={url} target="_blank" rel="noopener noreferrer">
      {label} ↗
    </a>
  );
}

export function QuestionHeader(props: QuestionHeaderProps) {
  const { title, links, tag, backHref, tagHref, legend } = props;
  const [more, setMore] = useState(false);
  const [help, setHelp] = useState(false);
  return (
    <header className="iv-header">
      <div className="iv-head-row">
        <h1 className="iv-title">
          <Link className="iv-back" href={backHref} aria-label="All problems">
            ‹
          </Link>
          {title}
        </h1>
        {legend && (
          <button
            type="button"
            className="iv-help"
            aria-label="Colour legend"
            aria-expanded={help}
            onClick={() => setHelp(!help)}
          >
            ?
          </button>
        )}
      </div>
      <div className="iv-head-row">
        <div className="iv-links">
          {links.slice(0, SHOWN).map((link) => (
            <External key={link.url} {...link} />
          ))}
          {links.length > SHOWN && (
            <>
              <button
                type="button"
                className="iv-link"
                aria-expanded={more}
                onClick={() => setMore(!more)}
              >
                +{links.length - SHOWN}
              </button>
              <div className={`iv-pop-menu${more ? " is-open" : ""}`}>
                {links.slice(SHOWN).map((link) => (
                  <External key={link.url} {...link} />
                ))}
              </div>
            </>
          )}
        </div>
        {tagHref ? (
          <Link className="iv-tag" href={tagHref}>
            {tag} ›
          </Link>
        ) : (
          <span className="iv-tag">{tag}</span>
        )}
      </div>
      {legend && (
        <div className={`iv-legend${help ? " is-open" : ""}`}>
          {legend.map((word, i) => (
            <span key={word}>
              <i className={`iv-s-${TONES[i]}`} />
              {word}
            </span>
          ))}
        </div>
      )}
    </header>
  );
}
