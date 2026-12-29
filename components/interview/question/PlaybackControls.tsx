import { Icon } from "@/components/visualizer/ui/Icon";
import type { Step } from "@/lib/interview/types";

interface PlaybackControlsProps {
  steps: Step[];
  at: number;
  playing: boolean;
  canPlay: boolean;
  onSeek: (i: number) => void;
  onBack: () => void;
  onNext: () => void;
  onToggle: () => void;
}

export function PlaybackControls(props: PlaybackControlsProps) {
  const { steps, at, playing, canPlay } = props;
  return (
    <div className="iv-controls">
      <div className="iv-ticks">
        {steps.map((step, i) => (
          <button
            key={i}
            type="button"
            className={`iv-tick${step.moves.length > 1 ? " is-group" : ""}${i < at ? " is-past" : ""}${i === at ? " is-now" : ""}`}
            aria-label={`Step ${i + 1}`}
            aria-current={i === at ? "step" : undefined}
            onClick={() => props.onSeek(i)}
          />
        ))}
      </div>
      <div className="iv-buttons">
        <button
          type="button"
          className="iv-btn"
          aria-label="Back"
          disabled={at === 0}
          onClick={props.onBack}
        >
          <Icon name="chevron-left" />
        </button>
        {canPlay && (
          <button
            type="button"
            className="iv-btn"
            aria-label={playing ? "Pause" : "Play"}
            onClick={props.onToggle}
          >
            <Icon name={playing ? "player-pause" : "player-play"} />
          </button>
        )}
        <button
          type="button"
          className="iv-btn is-primary"
          aria-label="Next"
          disabled={at === steps.length - 1}
          onClick={props.onNext}
        >
          <Icon name="chevron-right" />
        </button>
      </div>
    </div>
  );
}
