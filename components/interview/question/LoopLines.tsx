export function LoopLines({ lines, current }: { lines: string[]; current?: number }) {
  return (
    <ol className="iv-loop">
      {lines.map((line, i) => (
        <li key={line} className={i === current ? "is-now" : ""}>
          {line}
        </li>
      ))}
    </ol>
  );
}
