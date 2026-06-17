import type { PlanningMode } from '../algorithms/types';

export type PlannerComparisonRow = {
  mode: PlanningMode;
  name: string;
  solved: boolean;
  cost: number;
  makespan: number;
  conflicts: number;
  effort: number;
  note: string;
};

type PlannerComparisonPanelProps = {
  rows: PlannerComparisonRow[];
  isRunning: boolean;
  onCompare: () => void;
};

export function PlannerComparisonPanel({
  rows,
  isRunning,
  onCompare,
}: PlannerComparisonPanelProps) {
  return (
    <section className="panel planner-comparison-panel" aria-label="Planner comparison">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Compare</p>
          <h2>Planners</h2>
        </div>
        <button className="icon-action" disabled={isRunning} onClick={onCompare} type="button">
          {isRunning ? 'Running' : 'Compare'}
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="empty-state">
          Run Compare to show why Independent A* can be short but conflicting,
          Prioritized Search is fast but order-sensitive, and CBS searches
          constraints for a conflict-free solution.
        </p>
      ) : (
        <div className="comparison-list">
          {rows.map((row) => (
            <div className={`comparison-row ${row.solved ? 'is-solved' : 'is-failed'}`} key={row.mode}>
              <strong>{row.name}</strong>
              <span>{row.solved ? 'Solved' : 'Failed'}</span>
              <span>cost {row.cost}</span>
              <span>span {row.makespan}</span>
              <span>conflicts {row.conflicts}</span>
              <small>{row.note || `effort ${row.effort}`}</small>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
