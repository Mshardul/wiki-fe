import { useExiting } from "../hooks/useExiting";

interface StackViewProps {
  label: string;
  items: { id: number; text: string }[];
  compare: number | null;
  incoming: string | null;
  leaving: Record<number, string>;
  animate: boolean;
}

export function StackView({ label, items, compare, incoming, leaving, animate }: StackViewProps) {
  const labelled = Object.keys(leaving).length > 0;
  const shown = useExiting(items, animate ? (labelled ? 900 : 450) : 0);
  return (
    <div className="iv-stack">
      <div className="iv-label">{label}</div>
      <div className={`iv-incoming${incoming ? " is-on" : ""}`}>
        {incoming ? `${incoming} ↓` : ""}
      </div>
      <div className="iv-stack-body">
        {shown.map(({ item, leaving: out }) => (
          <div
            key={item.id}
            className={`iv-item${compare === item.id ? " is-compare" : ""}${out ? " is-leaving" : ""}`}
          >
            {out ? (leaving[item.id] ?? item.text) : item.text}
          </div>
        ))}
      </div>
    </div>
  );
}
