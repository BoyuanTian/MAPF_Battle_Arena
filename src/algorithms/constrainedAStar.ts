import type {
  Agent,
  CBSConstraint,
  Cell,
  EdgeConstraint,
  GridSize,
  VertexConstraint,
} from './types';
import { cellKey, isInsideGrid } from '../utils/grid';

type TimedNode = {
  cell: Cell;
  time: number;
  gScore: number;
  fScore: number;
};

export type ConstrainedAStarInput = GridSize & {
  agent: Agent;
  obstacles: Set<string>;
  constraints: CBSConstraint[];
  maxTimestep: number;
  maxExpansions: number;
};

export type ConstrainedAStarResult = {
  found: boolean;
  path: Cell[];
  expandedNodes: number;
  limitReached: boolean;
};

const DIRECTIONS: Cell[] = [
  { row: -1, col: 0 },
  { row: 0, col: 1 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
  { row: 0, col: 0 },
];

function heuristic(a: Cell, b: Cell): number {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

function sameCell(a: Cell, b: Cell): boolean {
  return a.row === b.row && a.col === b.col;
}

function timedKey(cell: Cell, time: number): string {
  return `${cellKey(cell)}@${time}`;
}

function getCandidates(cell: Cell, size: GridSize): Cell[] {
  return DIRECTIONS.map((direction) => ({
    row: cell.row + direction.row,
    col: cell.col + direction.col,
  })).filter((candidate) => isInsideGrid(candidate, size));
}

function findLowestFScore(openSet: Map<string, TimedNode>): TimedNode {
  let best: TimedNode | null = null;

  for (const candidate of openSet.values()) {
    if (
      !best ||
      candidate.fScore < best.fScore ||
      (candidate.fScore === best.fScore && candidate.time < best.time)
    ) {
      best = candidate;
    }
  }

  if (!best) {
    throw new Error('Cannot choose from an empty open set.');
  }

  return best;
}

function reconstructPath(
  cameFrom: Map<string, string>,
  cellsByState: Map<string, Cell>,
  currentKey: string,
): Cell[] {
  const path: Cell[] = [];
  let key: string | undefined = currentKey;

  while (key) {
    const cell = cellsByState.get(key);

    if (!cell) {
      break;
    }

    path.unshift(cell);
    key = cameFrom.get(key);
  }

  return path;
}

function constraintsForAgent(
  agentId: string,
  constraints: CBSConstraint[],
): CBSConstraint[] {
  return constraints.filter((constraint) => constraint.agentId === agentId);
}

function violatesVertexConstraint(
  cell: Cell,
  timestep: number,
  constraints: VertexConstraint[],
): boolean {
  return constraints.some(
    (constraint) => constraint.timestep === timestep && sameCell(constraint.cell, cell),
  );
}

function violatesEdgeConstraint(
  from: Cell,
  to: Cell,
  timestep: number,
  constraints: EdgeConstraint[],
): boolean {
  return constraints.some(
    (constraint) =>
      constraint.timestep === timestep &&
      sameCell(constraint.from, from) &&
      sameCell(constraint.to, to),
  );
}

export function runConstrainedAStar(
  input: ConstrainedAStarInput,
): ConstrainedAStarResult {
  const { agent, obstacles, maxTimestep, maxExpansions } = input;

  if (
    !agent.start ||
    !agent.goal ||
    obstacles.has(cellKey(agent.start)) ||
    obstacles.has(cellKey(agent.goal))
  ) {
    return { found: false, path: [], expandedNodes: 0, limitReached: false };
  }

  const agentConstraints = constraintsForAgent(agent.id, input.constraints);
  const vertexConstraints = agentConstraints.filter(
    (constraint): constraint is VertexConstraint => constraint.type === 'vertex',
  );
  const edgeConstraints = agentConstraints.filter(
    (constraint): constraint is EdgeConstraint => constraint.type === 'edge',
  );

  if (violatesVertexConstraint(agent.start, 0, vertexConstraints)) {
    return { found: false, path: [], expandedNodes: 0, limitReached: false };
  }

  const startKey = timedKey(agent.start, 0);
  const openSet = new Map<string, TimedNode>();
  const closedSet = new Set<string>();
  const cameFrom = new Map<string, string>();
  const cellsByState = new Map<string, Cell>([[startKey, agent.start]]);
  const gScores = new Map<string, number>([[startKey, 0]]);
  let expandedNodes = 0;

  openSet.set(startKey, {
    cell: agent.start,
    time: 0,
    gScore: 0,
    fScore: heuristic(agent.start, agent.goal),
  });

  while (openSet.size > 0) {
    if (expandedNodes >= maxExpansions) {
      return { found: false, path: [], expandedNodes, limitReached: true };
    }

    const current = findLowestFScore(openSet);
    const currentKey = timedKey(current.cell, current.time);

    openSet.delete(currentKey);

    if (closedSet.has(currentKey)) {
      continue;
    }

    closedSet.add(currentKey);
    expandedNodes += 1;

    if (sameCell(current.cell, agent.goal)) {
      return {
        found: true,
        path: reconstructPath(cameFrom, cellsByState, currentKey),
        expandedNodes,
        limitReached: false,
      };
    }

    if (current.time >= maxTimestep) {
      continue;
    }

    for (const candidate of getCandidates(current.cell, input)) {
      const nextTime = current.time + 1;
      const candidateKey = cellKey(candidate);

      if (
        obstacles.has(candidateKey) ||
        violatesVertexConstraint(candidate, nextTime, vertexConstraints) ||
        violatesEdgeConstraint(current.cell, candidate, nextTime, edgeConstraints)
      ) {
        continue;
      }

      const nextKey = timedKey(candidate, nextTime);
      const tentativeGScore = current.gScore + 1;
      const existingGScore = gScores.get(nextKey) ?? Number.POSITIVE_INFINITY;

      if (tentativeGScore >= existingGScore) {
        continue;
      }

      cameFrom.set(nextKey, currentKey);
      cellsByState.set(nextKey, candidate);
      gScores.set(nextKey, tentativeGScore);
      openSet.set(nextKey, {
        cell: candidate,
        time: nextTime,
        gScore: tentativeGScore,
        fScore: tentativeGScore + heuristic(candidate, agent.goal),
      });
    }
  }

  return { found: false, path: [], expandedNodes, limitReached: false };
}
