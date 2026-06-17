import type { Agent } from '../algorithms/types';

export function moveAgentById(
  agents: Agent[],
  agentId: string,
  direction: -1 | 1,
): Agent[] {
  const currentIndex = agents.findIndex((agent) => agent.id === agentId);
  const nextIndex = currentIndex + direction;

  if (
    currentIndex < 0 ||
    nextIndex < 0 ||
    nextIndex >= agents.length
  ) {
    return agents;
  }

  const nextAgents = [...agents];
  const [agent] = nextAgents.splice(currentIndex, 1);
  nextAgents.splice(nextIndex, 0, agent);
  return nextAgents;
}
