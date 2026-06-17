import type { PathConflict, PlannedAgent } from '../algorithms/types';

type ConflictLogProps = {
  conflicts: PathConflict[];
  plannedAgents: PlannedAgent[];
  selectedConflictId: string | null;
  onSelectConflict: (conflict: PathConflict) => void;
};

export function ConflictLog({
  conflicts,
  plannedAgents,
  selectedConflictId,
  onSelectConflict,
}: ConflictLogProps) {
  const agentNames = new Map(
    plannedAgents.map((agent) => [agent.agentId, agent.name]),
  );

  return (
    <section className="panel conflict-log" aria-label="Conflict log">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Conflict log</p>
          <h2>{conflicts.length === 0 ? 'No conflicts' : `${conflicts.length} detected`}</h2>
        </div>
      </div>

      {conflicts.length === 0 ? (
        <p className="empty-state">Run Independent A* on intersecting routes to reveal conflicts.</p>
      ) : (
        <div className="conflict-list">
          {conflicts.map((conflict) => (
            <button
              className={`conflict-row ${
                conflict.id === selectedConflictId ? 'is-active' : ''
              }`}
              key={conflict.id}
              onClick={() => onSelectConflict(conflict)}
              type="button"
            >
              <span className={`conflict-type ${conflict.type}`}>
                {conflict.type}
              </span>
              <span className="conflict-copy">
                <strong>Step {conflict.timestep}</strong>
                <small>
                  {conflict.agentIds
                    .map((agentId) => agentNames.get(agentId) ?? agentId)
                    .join(' + ')}
                </small>
                {conflict.id === selectedConflictId ? (
                  <em>{conflict.description}</em>
                ) : null}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
