import { describe, expect, it } from 'vitest';
import type { Agent } from '../src/algorithms/types';
import { moveAgentById } from '../src/utils/agentOrder';

function agent(id: string): Agent {
  return {
    id,
    name: id,
    color: '#2563eb',
    start: { row: 0, col: 0 },
    goal: { row: 1, col: 1 },
  };
}

describe('moveAgentById', () => {
  it('moves an agent up in priority', () => {
    const result = moveAgentById([agent('a1'), agent('a2'), agent('a3')], 'a2', -1);

    expect(result.map((item) => item.id)).toEqual(['a2', 'a1', 'a3']);
  });

  it('moves an agent down in priority', () => {
    const result = moveAgentById([agent('a1'), agent('a2'), agent('a3')], 'a2', 1);

    expect(result.map((item) => item.id)).toEqual(['a1', 'a3', 'a2']);
  });

  it('does not move agents past list bounds', () => {
    const agents = [agent('a1'), agent('a2')];

    expect(moveAgentById(agents, 'a1', -1)).toBe(agents);
    expect(moveAgentById(agents, 'a2', 1)).toBe(agents);
  });
});
