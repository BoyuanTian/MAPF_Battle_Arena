import type { Agent, Cell, PathConflict, PlannedAgent } from '../algorithms/types';
import { cellKey, createEmptyGrid, sameCell } from '../utils/grid';

type GridProps = {
  rows: number;
  cols: number;
  obstacles: Set<string>;
  agents: Agent[];
  selectedAgentId: string;
  plannedAgents: PlannedAgent[];
  visited: Set<string>;
  path: Set<string>;
  currentConflicts: PathConflict[];
  selectedConflict: PathConflict | null;
  timestep: number;
  onCellClick: (cell: Cell) => void;
};

export function Grid({
  rows,
  cols,
  obstacles,
  agents,
  selectedAgentId,
  plannedAgents,
  visited,
  path,
  currentConflicts,
  selectedConflict,
  timestep,
  onCellClick,
}: GridProps) {
  const plannedByAgent = new Map(
    plannedAgents.map((plannedAgent) => [plannedAgent.agentId, plannedAgent]),
  );

  function getAgentPosition(agent: Agent): Cell | null {
    const plannedAgent = plannedByAgent.get(agent.id);

    if (!plannedAgent?.found || plannedAgent.path.length === 0) {
      return agent.start;
    }

    return plannedAgent.path[Math.min(timestep, plannedAgent.path.length - 1)];
  }

  return (
    <div
      className="grid-board"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      role="grid"
      aria-label="20 by 20 pathfinding map editor"
    >
      {createEmptyGrid({ rows, cols }).map((cell) => {
        const key = cellKey(cell);
        const classNames = ['grid-cell'];
        const startAgents = agents.filter((agent) => sameCell(agent.start, cell));
        const goalAgents = agents.filter((agent) => sameCell(agent.goal, cell));
        const robots = agents.filter((agent) => sameCell(getAgentPosition(agent), cell));
        const isCurrentConflict = currentConflicts.some((conflict) =>
          conflict.cells.some((conflictCell) => sameCell(conflictCell, cell)),
        );
        const isSelectedConflict = selectedConflict?.cells.some((conflictCell) =>
          sameCell(conflictCell, cell),
        );

        if (obstacles.has(key)) classNames.push('is-obstacle');
        if (visited.has(key)) classNames.push('is-visited');
        if (path.has(key)) classNames.push('is-path');
        if (startAgents.length > 0) classNames.push('is-start');
        if (goalAgents.length > 0) classNames.push('is-goal');
        if (robots.length > 0) classNames.push('has-robot');
        if (isCurrentConflict) classNames.push('is-conflict');
        if (isSelectedConflict) classNames.push('is-selected-conflict');

        return (
          <button
            aria-label={`Cell row ${cell.row + 1}, column ${cell.col + 1}`}
            className={classNames.join(' ')}
            key={key}
            onClick={() => onCellClick(cell)}
            type="button"
          >
            <span className="cell-badges" aria-hidden="true">
              {startAgents.slice(0, 2).map((agent) => (
                <span
                  className={`cell-marker start-marker ${
                    agent.id === selectedAgentId ? 'is-selected' : ''
                  }`}
                  key={`start-${agent.id}`}
                  style={{ background: agent.color }}
                >
                  S
                </span>
              ))}
              {goalAgents.slice(0, 2).map((agent) => (
                <span
                  className={`cell-marker goal-marker ${
                    agent.id === selectedAgentId ? 'is-selected' : ''
                  }`}
                  key={`goal-${agent.id}`}
                  style={{ borderColor: agent.color, color: agent.color }}
                >
                  G
                </span>
              ))}
            </span>
            {robots.length > 0 ? (
              <span className="robot-stack" aria-hidden="true">
                {robots.slice(0, 3).map((agent) => (
                  <span
                    className={`robot-dot ${
                      agent.id === selectedAgentId ? 'is-selected' : ''
                    }`}
                    key={agent.id}
                    style={{ background: agent.color }}
                  />
                ))}
              </span>
            ) : null}
            {isCurrentConflict ? <span className="conflict-pulse" aria-hidden="true" /> : null}
          </button>
        );
      })}
    </div>
  );
}
