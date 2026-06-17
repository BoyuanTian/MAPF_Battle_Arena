import { describe, expect, it } from 'vitest';
import { runAStar } from '../src/algorithms/astar';
import { cellKey } from '../src/utils/grid';

describe('runAStar', () => {
  it('finds the shortest path on an empty grid', () => {
    const result = runAStar({
      rows: 5,
      cols: 5,
      start: { row: 0, col: 0 },
      goal: { row: 2, col: 2 },
      obstacles: new Set(),
    });

    expect(result.found).toBe(true);
    expect(result.path).toHaveLength(5);
    expect(result.path.at(0)).toEqual({ row: 0, col: 0 });
    expect(result.path.at(-1)).toEqual({ row: 2, col: 2 });
    expect(result.expandedNodes).toBeGreaterThan(0);
  });

  it('routes around obstacles when a gap exists', () => {
    const obstacles = new Set(
      [
        { row: 1, col: 0 },
        { row: 1, col: 1 },
        { row: 1, col: 3 },
        { row: 1, col: 4 },
      ].map(cellKey),
    );

    const result = runAStar({
      rows: 5,
      cols: 5,
      start: { row: 0, col: 2 },
      goal: { row: 4, col: 2 },
      obstacles,
    });

    expect(result.found).toBe(true);
    expect(result.path.some((cell) => obstacles.has(cellKey(cell)))).toBe(false);
    expect(result.path).toContainEqual({ row: 1, col: 2 });
  });

  it('reports failure when the goal is unreachable', () => {
    const obstacles = new Set(
      [
        { row: 0, col: 1 },
        { row: 1, col: 0 },
      ].map(cellKey),
    );

    const result = runAStar({
      rows: 3,
      cols: 3,
      start: { row: 0, col: 0 },
      goal: { row: 2, col: 2 },
      obstacles,
    });

    expect(result.found).toBe(false);
    expect(result.path).toEqual([]);
    expect(result.expandedNodes).toBe(1);
  });

  it('rejects starts or goals placed on obstacles', () => {
    const result = runAStar({
      rows: 3,
      cols: 3,
      start: { row: 0, col: 0 },
      goal: { row: 2, col: 2 },
      obstacles: new Set([cellKey({ row: 0, col: 0 })]),
    });

    expect(result.found).toBe(false);
    expect(result.expandedNodes).toBe(0);
  });
});
