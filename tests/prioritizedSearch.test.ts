import { describe, expect, it } from 'vitest';
import { runPrioritizedSearch } from '../src/algorithms/prioritizedSearch';

describe('runPrioritizedSearch', () => {
  it('plans multiple agents on a small open map', () => {
    const result = runPrioritizedSearch({
      rows: 4,
      cols: 4,
      obstacles: new Set(),
      agents: [
        {
          id: 'a1',
          name: 'Agent 1',
          color: '#2563eb',
          start: { row: 0, col: 0 },
          goal: { row: 0, col: 3 },
        },
        {
          id: 'a2',
          name: 'Agent 2',
          color: '#dc2626',
          start: { row: 3, col: 0 },
          goal: { row: 3, col: 3 },
        },
      ],
    });

    expect(result.found).toBe(true);
    expect(result.solvedAgents).toBe(2);
    expect(result.failedAgents).toBe(0);
    expect(result.totalPathCost).toBe(6);
    expect(result.makespan).toBe(3);
  });

  it('uses waits or detours to avoid vertex reservations', () => {
    const result = runPrioritizedSearch({
      rows: 3,
      cols: 3,
      obstacles: new Set(),
      agents: [
        {
          id: 'a1',
          name: 'Agent 1',
          color: '#2563eb',
          start: { row: 0, col: 1 },
          goal: { row: 2, col: 1 },
        },
        {
          id: 'a2',
          name: 'Agent 2',
          color: '#dc2626',
          start: { row: 2, col: 0 },
          goal: { row: 0, col: 1 },
        },
      ],
    });

    const firstPath = result.agents[0].path;
    const secondPath = result.agents[1].path;

    expect(result.found).toBe(true);

    for (let time = 0; time <= result.makespan; time += 1) {
      const first = firstPath[Math.min(time, firstPath.length - 1)];
      const second = secondPath[Math.min(time, secondPath.length - 1)];
      expect(second).not.toEqual(first);
    }
  });

  it('avoids edge swaps between consecutive timesteps', () => {
    const result = runPrioritizedSearch({
      rows: 2,
      cols: 3,
      obstacles: new Set(),
      agents: [
        {
          id: 'a1',
          name: 'Agent 1',
          color: '#2563eb',
          start: { row: 0, col: 0 },
          goal: { row: 0, col: 1 },
        },
        {
          id: 'a2',
          name: 'Agent 2',
          color: '#dc2626',
          start: { row: 0, col: 1 },
          goal: { row: 0, col: 0 },
        },
      ],
    });

    const secondPath = result.agents[1].path;

    expect(result.found).toBe(true);
    expect(secondPath[1]).not.toEqual({ row: 0, col: 0 });
  });

  it('marks agents as failed when no time-expanded route exists', () => {
    const result = runPrioritizedSearch({
      rows: 2,
      cols: 2,
      maxTime: 4,
      obstacles: new Set(['0,1', '1,0']),
      agents: [
        {
          id: 'a1',
          name: 'Agent 1',
          color: '#2563eb',
          start: { row: 0, col: 0 },
          goal: { row: 1, col: 1 },
        },
      ],
    });

    expect(result.found).toBe(false);
    expect(result.solvedAgents).toBe(0);
    expect(result.failedAgents).toBe(1);
  });
});
