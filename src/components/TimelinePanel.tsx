import { Pause, Play, RotateCcw } from 'lucide-react';

type TimelinePanelProps = {
  timestep: number;
  makespan: number;
  isAnimating: boolean;
  hasConflicts: boolean;
  onTimestepChange: (timestep: number) => void;
  onPlayPause: () => void;
  onPreviousConflict: () => void;
  onNextConflict: () => void;
  onReset: () => void;
};

export function TimelinePanel({
  timestep,
  makespan,
  isAnimating,
  hasConflicts,
  onTimestepChange,
  onPlayPause,
  onPreviousConflict,
  onNextConflict,
  onReset,
}: TimelinePanelProps) {
  return (
    <section className="panel timeline-panel" aria-label="Timeline controls">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Timeline</p>
          <h2>Step {timestep}</h2>
        </div>
        <span className="timeline-total">/{makespan}</span>
      </div>

      <input
        aria-label="Inspect timestep"
        disabled={makespan === 0}
        max={makespan}
        min={0}
        onChange={(event) => onTimestepChange(Number(event.target.value))}
        type="range"
        value={Math.min(timestep, makespan)}
      />

      <div className="timeline-actions">
        <button disabled={makespan === 0} onClick={onPlayPause} type="button">
          {isAnimating ? (
            <Pause aria-hidden="true" size={18} />
          ) : (
            <Play aria-hidden="true" size={18} />
          )}
          <span>{isAnimating ? 'Pause' : 'Play'}</span>
        </button>
        <button onClick={onReset} type="button">
          <RotateCcw aria-hidden="true" size={18} />
          <span>Reset</span>
        </button>
      </div>

      <div className="conflict-step-actions">
        <button disabled={!hasConflicts} onClick={onPreviousConflict} type="button">
          Previous conflict
        </button>
        <button disabled={!hasConflicts} onClick={onNextConflict} type="button">
          Next conflict
        </button>
      </div>
    </section>
  );
}
