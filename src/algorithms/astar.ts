import type { AStarInput, AStarResult, Cell } from './types';
import { cellKey, isInsideGrid } from '../utils/grid';

type NodeRecord = {
  cell: Cell;
  gScore: number;
  fScore: number;
};

const DIRECTIONS: Cell[] = [
  { row: -1, col: 0 },
  { row: 0, col: 1 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
];

function heuristic(a: Cell, b: Cell): number {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

function getNeighbors(cell: Cell, rows: number, cols: number): Cell[] {
  return DIRECTIONS.map((direction) => ({
    row: cell.row + direction.row,
    col: cell.col + direction.col,
  })).filter((neighbor) => isInsideGrid(neighbor, { rows, cols }));
}

function reconstructPath(cameFrom: Map<string, string>, current: Cell): Cell[] {
  const path: Cell[] = [current];
  let currentKey = cellKey(current);

  while (cameFrom.has(currentKey)) {
    const previousKey = cameFrom.get(currentKey);

    if (!previousKey) {
      break;
    }

    const [row, col] = previousKey.split(',').map(Number);
    path.unshift({ row, col });
    currentKey = previousKey;
  }

  return path;
}

function findLowestFScore(openSet: Map<string, NodeRecord>): NodeRecord {
  let best: NodeRecord | null = null;

  for (const candidate of openSet.values()) {
    if (
      !best ||
      candidate.fScore < best.fScore ||
      (candidate.fScore === best.fScore && candidate.gScore > best.gScore)
    ) {
      best = candidate;
    }
  }

  if (!best) {
    throw new Error('Cannot choose from an empty open set.');
  }

  return best;
}

export function runAStar(input: AStarInput): AStarResult {
  const { rows, cols, start, goal, obstacles } = input;
  const startKey = cellKey(start);
  const goalKey = cellKey(goal);

  if (
    !isInsideGrid(start, { rows, cols }) ||
    !isInsideGrid(goal, { rows, cols }) ||
    obstacles.has(startKey) ||
    obstacles.has(goalKey)
  ) {
    return {
      found: false,
      path: [],
      visited: [],
      expandedNodes: 0,
    };
  }

  const openSet = new Map<string, NodeRecord>();
  const cameFrom = new Map<string, string>();
  const gScores = new Map<string, number>([[startKey, 0]]);
  const visited: Cell[] = [];
  const closedSet = new Set<string>();

  openSet.set(startKey, {
    cell: start,
    gScore: 0,
    fScore: heuristic(start, goal),
  });

  while (openSet.size > 0) {
    const current = findLowestFScore(openSet);
    const currentKey = cellKey(current.cell);

    openSet.delete(currentKey);

    if (closedSet.has(currentKey)) {
      continue;
    }

    closedSet.add(currentKey);
    visited.push(current.cell);

    if (currentKey === goalKey) {
      return {
        found: true,
        path: reconstructPath(cameFrom, current.cell),
        visited,
        expandedNodes: visited.length,
      };
    }

    for (const neighbor of getNeighbors(current.cell, rows, cols)) {
      const neighborKey = cellKey(neighbor);

      if (closedSet.has(neighborKey) || obstacles.has(neighborKey)) {
        continue;
      }

      const tentativeGScore = current.gScore + 1;
      const existingGScore = gScores.get(neighborKey) ?? Number.POSITIVE_INFINITY;

      if (tentativeGScore >= existingGScore) {
        continue;
      }

      cameFrom.set(neighborKey, currentKey);
      gScores.set(neighborKey, tentativeGScore);
      openSet.set(neighborKey, {
        cell: neighbor,
        gScore: tentativeGScore,
        fScore: tentativeGScore + heuristic(neighbor, goal),
      });
    }
  }

  return {
    found: false,
    path: [],
    visited,
    expandedNodes: visited.length,
  };
}
