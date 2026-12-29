import { Fragment } from "react";
import type { Tone } from "@/lib/interview/types";

interface TableViewProps {
  rows: string[];
  cols: string[];
  cells: (number | null)[][];
  marks: Record<string, Tone>;
}

export function TableView({ rows, cols, cells, marks }: TableViewProps) {
  return (
    <div
      className="iv-table"
      style={{
        gridTemplateColumns: `24px repeat(${cols.length}, 1fr)`,
        gridTemplateRows: `24px repeat(${rows.length}, 1fr)`,
      }}
    >
      <span />
      {cols.map((col, c) => (
        <span key={c} className="iv-head">
          {col}
        </span>
      ))}
      {rows.map((row, r) => (
        <Fragment key={r}>
          <span className="iv-head">{row}</span>
          {cols.map((_, c) => {
            const value = cells[r]?.[c] ?? null;
            const mark = marks[`${r},${c}`];
            return (
              <div
                key={c}
                className={`iv-cell${value === null ? "" : " is-set"}${mark ? ` iv-s-${mark}` : ""}`}
              >
                {value}
              </div>
            );
          })}
        </Fragment>
      ))}
    </div>
  );
}
