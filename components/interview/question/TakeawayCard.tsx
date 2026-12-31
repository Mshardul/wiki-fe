import Link from "next/link";
import { THUMBS } from "@/lib/interview/thumbs";
import type { Pattern, Question } from "@/lib/interview/types";
import { LoopLines } from "./LoopLines";

interface TakeawayCardProps {
  question: Question;
  title: string;
  pattern: Pattern;
  prev?: { slug: string; title: string };
  next?: { slug: string; title: string };
}

export function TakeawayCard({ question, title, pattern, prev, next }: TakeawayCardProps) {
  const { card } = question;
  return (
    <main className="iv-ask iv-take">
      <div className="iv-card iv-grow iv-flash">
        <div className="iv-label">{title}</div>
        <h3>{pattern.name}</h3>
        <div className="iv-thumb">
          <svg
            viewBox="0 0 120 66"
            role="img"
            aria-label={pattern.name}
            // nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml -- trusted, checked-in SVG
            dangerouslySetInnerHTML={{ __html: THUMBS[pattern.id] }}
          />
        </div>
        <p>{card.line}</p>
      </div>
      <div className="iv-card iv-say">
        <p>{card.cost}</p>
      </div>
      <div className="iv-card iv-point iv-chip-row iv-s-now">
        <p>
          <span className="iv-label">Spot</span> {card.clue}
        </p>
      </div>
      <div className="iv-card iv-chip-row">
        <LoopLines lines={question.loopLines} />
      </div>
      {prev && next && (
        <nav className="iv-nav">
          <Link className="iv-btn" href={`/interview/${prev.slug}/`}>
            ‹ {prev.title}
          </Link>
          <Link className="iv-btn" href={`/interview/${next.slug}/`}>
            {next.title} ›
          </Link>
        </nav>
      )}
    </main>
  );
}
