import { runAStar } from './astar';
import type {
  PlannedAgent,
  PrioritizedSearchInput,
  PrioritizedSearchResult,
} from './types';

export function runIndependentAStar(
  input: PrioritizedSearchInput,
): PrioritizedSearchResult {
  const plannedAgents: PlannedAgent[] = input.agents.map((agent) => {
    if (!agent.start || !agent.goal) {
      return {
        agentId: agent.id,
        name: agent.name,
        color: agent.color,
        found: false,
        path: [],
        expandedNodes: 0,
      };
    }

    const result = runAStar({
      rows: input.rows,
      cols: input.cols,
      start: agent.start,
      goal: agent.goal,
      obstacles: input.obstacles,
    });

    return {
      agentId: agent.id,
      name: agent.name,
      color: agent.color,
      found: result.found,
      path: result.path,
      expandedNodes: result.expandedNodes,
    };
  });

  const solvedAgents = plannedAgents.filter((agent) => agent.found).length;
  const failedAgents = plannedAgents.length - solvedAgents;
  const makespan = plannedAgents.reduce(
    (longest, agent) => Math.max(longest, agent.found ? agent.path.length - 1 : 0),
    0,
  );
  const totalPathCost = plannedAgents.reduce(
    (total, agent) => total + (agent.found ? Math.max(agent.path.length - 1, 0) : 0),
    0,
  );
  const expandedNodes = plannedAgents.reduce(
    (total, agent) => total + agent.expandedNodes,
    0,
  );

  return {
    found: failedAgents === 0 && plannedAgents.length > 0,
    agents: plannedAgents,
    totalPathCost,
    makespan,
    solvedAgents,
    failedAgents,
    expandedNodes,
  };
}
