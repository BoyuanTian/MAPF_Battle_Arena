type MetricsPanelProps = {
  totalPathCost: number;
  makespan: number;
  solvedAgents: number;
  failedAgents: number;
  expandedNodes: number;
  cbsHighLevelNodes?: number;
  cbsLowLevelExpansions?: number;
  cbsConstraintCount?: number;
  cbsLimitReached?: boolean;
  cbsMessage?: string;
  vertexConflicts: number;
  edgeConflicts: number;
  totalConflicts: number;
  firstConflictTimestep: number | null;
  conflictFree: boolean;
  found: boolean | null;
};

export function MetricsPanel({
  totalPathCost,
  makespan,
  solvedAgents,
  failedAgents,
  expandedNodes,
  cbsHighLevelNodes,
  cbsLowLevelExpansions,
  cbsConstraintCount,
  cbsLimitReached,
  cbsMessage,
  vertexConflicts,
  edgeConflicts,
  totalConflicts,
  firstConflictTimestep,
  conflictFree,
  found,
}: MetricsPanelProps) {
  const statusLabel = found === null
    ? 'Not run yet'
    : found && conflictFree
      ? 'Conflict-free'
      : found
        ? 'Has conflicts'
        : 'Unsolved agents';

  return (
    <section className="panel metrics-panel" aria-label="Pathfinding metrics">
      <p className="eyebrow">Run metrics</p>
      <div className="metric-list">
        <div className="metric">
          <span>Total path cost</span>
          <strong>{totalPathCost}</strong>
        </div>
        <div className="metric">
          <span>Makespan</span>
          <strong>{makespan}</strong>
        </div>
        <div className="metric">
          <span>Agents solved</span>
          <strong>{solvedAgents}</strong>
        </div>
        <div className="metric">
          <span>Failed agents</span>
          <strong className={failedAgents > 0 ? 'status-fail' : 'status-ok'}>
            {failedAgents}
          </strong>
        </div>
        <div className="metric">
          <span>Expanded nodes</span>
          <strong>{expandedNodes}</strong>
        </div>
        {cbsHighLevelNodes !== undefined ? (
          <>
            <div className="metric">
              <span>CBS nodes expanded</span>
              <strong>{cbsHighLevelNodes}</strong>
            </div>
            <div className="metric">
              <span>Low-level expansions</span>
              <strong>{cbsLowLevelExpansions ?? 0}</strong>
            </div>
            <div className="metric">
              <span>Final constraints</span>
              <strong>{cbsConstraintCount ?? 0}</strong>
            </div>
            <div className="metric">
              <span>Limit reached</span>
              <strong className={cbsLimitReached ? 'status-fail' : 'status-ok'}>
                {cbsLimitReached ? 'Yes' : 'No'}
              </strong>
            </div>
          </>
        ) : null}
        <div className="metric">
          <span>Vertex conflicts</span>
          <strong className={vertexConflicts > 0 ? 'status-fail' : 'status-ok'}>
            {vertexConflicts}
          </strong>
        </div>
        <div className="metric">
          <span>Edge conflicts</span>
          <strong className={edgeConflicts > 0 ? 'status-fail' : 'status-ok'}>
            {edgeConflicts}
          </strong>
        </div>
        <div className="metric">
          <span>Total conflicts</span>
          <strong className={totalConflicts > 0 ? 'status-fail' : 'status-ok'}>
            {totalConflicts}
          </strong>
        </div>
        <div className="metric">
          <span>First conflict</span>
          <strong>{firstConflictTimestep ?? 'None'}</strong>
        </div>
        <div className="metric">
          <span>Status</span>
          <strong className={found === false || !conflictFree ? 'status-fail' : 'status-ok'}>
            {statusLabel}
          </strong>
        </div>
      </div>
      {cbsMessage ? <p className="metric-note">{cbsMessage}</p> : null}
    </section>
  );
}
