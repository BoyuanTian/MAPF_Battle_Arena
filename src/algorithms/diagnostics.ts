import type { Agent, AgentDiagnostic, PathConflict, PlannedAgent } from './types';

export function countWaitActions(path: PlannedAgent['path']): number {
  let waits = 0;

  for (let index = 1; index < path.length; index += 1) {
    if (path[index].row === path[index - 1].row && path[index].col === path[index - 1].col) {
      waits += 1;
    }
  }

  return waits;
}

export function createAgentDiagnostics(
  agents: Agent[],
  plannedAgents: PlannedAgent[],
  conflicts: PathConflict[],
): AgentDiagnostic[] {
  const plannedById = new Map(
    plannedAgents.map((plannedAgent) => [plannedAgent.agentId, plannedAgent]),
  );

  return agents.map((agent, index) => {
    const plannedAgent = plannedById.get(agent.id);
    const solved = Boolean(plannedAgent?.found);
    const path = plannedAgent?.path ?? [];
    const conflictCount = conflicts.filter((conflict) =>
      conflict.agentIds.includes(agent.id),
    ).length;

    return {
      agentId: agent.id,
      name: agent.name,
      color: agent.color,
      priority: index + 1,
      solved,
      pathLength: solved ? Math.max(path.length - 1, 0) : 0,
      waitCount: solved ? countWaitActions(path) : 0,
      start: agent.start,
      goal: agent.goal,
      finalTimestep: solved ? Math.max(path.length - 1, 0) : null,
      conflictCount,
      status: solved
        ? 'Solved'
        : 'Failed to find path under current reservations.',
    };
  });
}
