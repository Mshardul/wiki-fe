import { Fragment } from "react";

export function WordsView({ words }: { words: string[] }) {
  return (
    <div className="iv-words">
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 && <b>↓</b>}
          <div>
            {[...(word || "∅")].map((letter, j) => (
              <span key={j}>{letter}</span>
            ))}
          </div>
        </Fragment>
      ))}
    </div>
  );
}
