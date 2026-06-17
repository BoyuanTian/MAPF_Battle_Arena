import { describe, expect, it } from 'vitest';
import { runConstrainedAStar } from '../src/algorithms/constrainedAStar';
import type { Agent, CBSConstraint } from '../src/algorithms/types';

const agent: Agent = {
  id: 'a1',
  name: 'Agent 1',
  color: '#2563eb',
  start: { row: 0, col: 0 },
  goal: { row: 0, col: 2 },
};

describe('runConstrainedAStar', () => {
  it('avoids a forbidden vertex at a specific timestep', () => {
    const constraints: CBSConstraint[] = [
      {
        type: 'vertex',
        agentId: 'a1',
        timestep: 1,
        cell: { row: 0, col: 1 },
      },
    ];

    const result = runConstrainedAStar({
      rows: 3,
      cols: 3,
      agent,
      obstacles: new Set(),
      constraints,
      maxTimestep: 8,
      maxExpansions: 100,
    });

    expect(result.found).toBe(true);
    expect(result.path[1]).not.toEqual({ row: 0, col: 1 });
  });

  it('avoids a forbidden edge movement at a specific timestep', () => {
    const constraints: CBSConstraint[] = [
      {
        type: 'edge',
        agentId: 'a1',
        timestep: 1,
        from: { row: 0, col: 0 },
        to: { row: 0, col: 1 },
      },
    ];

    const result = runConstrainedAStar({
      rows: 3,
      cols: 3,
      agent,
      obstacles: new Set(),
      constraints,
      maxTimestep: 8,
      maxExpansions: 100,
    });

    expect(result.found).toBe(true);
    expect(result.path[0]).toEqual({ row: 0, col: 0 });
    expect(result.path[1]).not.toEqual({ row: 0, col: 1 });
  });

  it('returns a limit status when expansion budget is exhausted', () => {
    const result = runConstrainedAStar({
      rows: 10,
      cols: 10,
      agent: {
        ...agent,
        goal: { row: 9, col: 9 },
      },
      obstacles: new Set(),
      constraints: [],
      maxTimestep: 30,
      maxExpansions: 1,
    });

    expect(result.found).toBe(false);
    expect(result.limitReached).toBe(true);
  });
});
