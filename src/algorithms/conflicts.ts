import type { Cell, PathConflict, PlannedAgent } from './types';
import { cellKey } from '../utils/grid';

function formatCell(cell: Cell): string {
  return `(${cell.row + 1}, ${cell.col + 1})`;
}

function getPositionAt(path: Cell[], timestep: number): Cell | null {
  if (path.length === 0) {
    return null;
  }

  return path[Math.min(timestep, path.length - 1)];
}

function sameCell(a: Cell | null, b: Cell | null): boolean {
  return Boolean(a && b && a.row === b.row && a.col === b.col);
}

function uniqueCells(cells: Cell[]): Cell[] {
  const seen = new Set<string>();
  const unique: Cell[] = [];

  for (const cell of cells) {
    const key = cellKey(cell);

    if (!seen.has(key)) {
      seen.add(key);
      unique.push(cell);
    }
  }

  return unique;
}

export function detectConflicts(plannedAgents: PlannedAgent[]): PathConflict[] {
  const solvedAgents = plannedAgents.filter((agent) => agent.found && agent.path.length > 0);
  const makespan = solvedAgents.reduce(
    (longest, agent) => Math.max(longest, agent.path.length - 1),
    0,
  );
  const conflicts: PathConflict[] = [];

  for (let timestep = 0; timestep <= makespan; timestep += 1) {
    const agentsByCell = new Map<string, PlannedAgent[]>();

    for (const agent of solvedAgents) {
      const position = getPositionAt(agent.path, timestep);

      if (!position) {
        continue;
      }

      const key = cellKey(position);
      agentsByCell.set(key, [...(agentsByCell.get(key) ?? []), agent]);
    }

    for (const [key, agentsAtCell] of agentsByCell.entries()) {
      if (agentsAtCell.length < 2) {
        continue;
      }

      const [row, col] = key.split(',').map(Number);
      const names = agentsAtCell.map((agent) => agent.name).join(', ');

      conflicts.push({
        id: `vertex-${timestep}-${key}-${agentsAtCell
          .map((agent) => agent.agentId)
          .join('-')}`,
        type: 'vertex',
        timestep,
        agentIds: agentsAtCell.map((agent) => agent.agentId),
        cells: [{ row, col }],
        description: `${names} occupy ${formatCell({ row, col })} at timestep ${timestep}.`,
      });
    }
  }

  for (let timestep = 0; timestep < makespan; timestep += 1) {
    for (let firstIndex = 0; firstIndex < solvedAgents.length; firstIndex += 1) {
      for (
        let secondIndex = firstIndex + 1;
        secondIndex < solvedAgents.length;
        secondIndex += 1
      ) {
        const firstAgent = solvedAgents[firstIndex];
        const secondAgent = solvedAgents[secondIndex];
        const firstFrom = getPositionAt(firstAgent.path, timestep);
        const firstTo = getPositionAt(firstAgent.path, timestep + 1);
        const secondFrom = getPositionAt(secondAgent.path, timestep);
        const secondTo = getPositionAt(secondAgent.path, timestep + 1);

        if (
          sameCell(firstFrom, secondTo) &&
          sameCell(firstTo, secondFrom) &&
          !sameCell(firstFrom, firstTo) &&
          !sameCell(secondFrom, secondTo) &&
          firstFrom &&
          firstTo &&
          secondFrom &&
          secondTo
        ) {
          conflicts.push({
            id: `edge-${timestep + 1}-${firstAgent.agentId}-${secondAgent.agentId}`,
            type: 'edge',
            timestep: timestep + 1,
            agentIds: [firstAgent.agentId, secondAgent.agentId],
            cells: uniqueCells([firstFrom, firstTo]),
            description: `${firstAgent.name} and ${secondAgent.name} swap ${formatCell(
              firstFrom,
            )} and ${formatCell(firstTo)} between timesteps ${timestep} and ${
              timestep + 1
            }.`,
          });
        }
      }
    }
  }

  return conflicts.sort((a, b) => a.timestep - b.timestep || a.type.localeCompare(b.type));
}

export function getConflictSummary(conflicts: PathConflict[]) {
  const vertexConflicts = conflicts.filter((conflict) => conflict.type === 'vertex').length;
  const edgeConflicts = conflicts.filter((conflict) => conflict.type === 'edge').length;
  const firstConflictTimestep = conflicts[0]?.timestep ?? null;

  return {
    vertexConflicts,
    edgeConflicts,
    totalConflicts: conflicts.length,
    firstConflictTimestep,
    conflictFree: conflicts.length === 0,
  };
}
