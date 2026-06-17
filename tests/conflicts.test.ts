import { describe, expect, it } from 'vitest';
import { detectConflicts, getConflictSummary } from '../src/algorithms/conflicts';
import type { PlannedAgent } from '../src/algorithms/types';

function plannedAgent(agentId: string, path: Array<[number, number]>): PlannedAgent {
  return {
    agentId,
    name: agentId,
    color: '#2563eb',
    found: true,
    path: path.map(([row, col]) => ({ row, col })),
    expandedNodes: 0,
  };
}

describe('detectConflicts', () => {
  it('returns no conflicts for separated paths', () => {
    const conflicts = detectConflicts([
      plannedAgent('a1', [
        [0, 0],
        [0, 1],
      ]),
      plannedAgent('a2', [
        [2, 0],
        [2, 1],
      ]),
    ]);

    expect(conflicts).toEqual([]);
    expect(getConflictSummary(conflicts).conflictFree).toBe(true);
  });

  it('detects vertex conflicts', () => {
    const conflicts = detectConflicts([
      plannedAgent('a1', [
        [0, 0],
        [1, 1],
      ]),
      plannedAgent('a2', [
        [2, 2],
        [1, 1],
      ]),
    ]);

    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]).toMatchObject({
      type: 'vertex',
      timestep: 1,
      agentIds: ['a1', 'a2'],
      cells: [{ row: 1, col: 1 }],
    });
  });

  it('detects edge conflicts', () => {
    const conflicts = detectConflicts([
      plannedAgent('a1', [
        [0, 0],
        [0, 1],
      ]),
      plannedAgent('a2', [
        [0, 1],
        [0, 0],
      ]),
    ]);

    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].type).toBe('edge');
    expect(conflicts[0].timestep).toBe(1);
    expect(conflicts[0].cells).toEqual([
      { row: 0, col: 0 },
      { row: 0, col: 1 },
    ]);
  });

  it('detects multiple conflict types in one solution', () => {
    const conflicts = detectConflicts([
      plannedAgent('a1', [
        [0, 0],
        [0, 1],
        [1, 1],
      ]),
      plannedAgent('a2', [
        [0, 1],
        [0, 0],
        [1, 1],
      ]),
    ]);
    const summary = getConflictSummary(conflicts);

    expect(summary.edgeConflicts).toBe(1);
    expect(summary.vertexConflicts).toBe(1);
    expect(summary.totalConflicts).toBe(2);
    expect(summary.firstConflictTimestep).toBe(1);
  });

  it('handles paths of different lengths by holding agents at goals', () => {
    const conflicts = detectConflicts([
      plannedAgent('a1', [[0, 0]]),
      plannedAgent('a2', [
        [2, 0],
        [1, 0],
        [0, 0],
      ]),
    ]);

    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]).toMatchObject({
      type: 'vertex',
      timestep: 2,
    });
  });

  it('detects agents waiting at the same goal', () => {
    const conflicts = detectConflicts([
      plannedAgent('a1', [
        [0, 0],
        [0, 1],
      ]),
      plannedAgent('a2', [
        [2, 1],
        [1, 1],
        [0, 1],
      ]),
    ]);

    expect(conflicts.some((conflict) => conflict.timestep === 2)).toBe(true);
    expect(conflicts.at(-1)?.type).toBe('vertex');
  });
});
