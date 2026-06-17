import { describe, expect, it } from 'vitest';
import { runCBS } from '../src/algorithms/cbs';
import { detectConflicts } from '../src/algorithms/conflicts';

describe('runCBS', () => {
  it('solves a simple vertex conflict', () => {
    const result = runCBS({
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
          start: { row: 2, col: 1 },
          goal: { row: 0, col: 1 },
        },
      ],
    });

    expect(result.found).toBe(true);
    expect(detectConflicts(result.agents)).toEqual([]);
    expect(result.cbs?.highLevelNodesExpanded).toBeGreaterThan(0);
  });

  it('solves a simple edge conflict', () => {
    const result = runCBS({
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

    expect(result.found).toBe(true);
    expect(detectConflicts(result.agents)).toEqual([]);
  });

  it('returns limit status on a hard search when high-level budget is tiny', () => {
    const result = runCBS(
      {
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
      },
      { maxHighLevelNodes: 1 },
    );

    expect(result.found).toBe(false);
    expect(result.cbs?.limitReached).toBe(true);
  });

  it('calculates cost and makespan for a solved CBS result', () => {
    const result = runCBS({
      rows: 4,
      cols: 4,
      obstacles: new Set(),
      agents: [
        {
          id: 'a1',
          name: 'Agent 1',
          color: '#2563eb',
          start: { row: 0, col: 0 },
          goal: { row: 0, col: 2 },
        },
        {
          id: 'a2',
          name: 'Agent 2',
          color: '#dc2626',
          start: { row: 3, col: 0 },
          goal: { row: 3, col: 2 },
        },
      ],
    });

    expect(result.found).toBe(true);
    expect(result.totalPathCost).toBe(4);
    expect(result.makespan).toBe(2);
    expect(result.cbs?.finalConstraintCount).toBe(0);
  });
});
