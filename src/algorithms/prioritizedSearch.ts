import type {
  Agent,
  Cell,
  GridSize,
  PlannedAgent,
  PrioritizedSearchInput,
  PrioritizedSearchResult,
} from './types';
import { ReservationTable } from './reservationTable';
import { cellKey, isInsideGrid } from '../utils/grid';

type TimedNode = {
  cell: Cell;
  time: number;
  gScore: number;
  fScore: number;
};

type TimedSearchResult = {
  found: boolean;
  path: Cell[];
  expandedNodes: number;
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

function reconstructTimedPath(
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

function runTimedAStar(
  agent: Agent,
  size: GridSize,
  obstacles: Set<string>,
  reservations: ReservationTable,
  maxTime: number,
): TimedSearchResult {
  if (
    !agent.start ||
    !agent.goal ||
    obstacles.has(cellKey(agent.start)) ||
    obstacles.has(cellKey(agent.goal)) ||
    reservations.isVertexReserved(agent.start, 0)
  ) {
    return { found: false, path: [], expandedNodes: 0 };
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
    const current = findLowestFScore(openSet);
    const currentKey = timedKey(current.cell, current.time);

    openSet.delete(currentKey);

    if (closedSet.has(currentKey)) {
      continue;
    }

    closedSet.add(currentKey);
    expandedNodes += 1;

    if (cellKey(current.cell) === cellKey(agent.goal)) {
      return {
        found: true,
        path: reconstructTimedPath(cameFrom, cellsByState, currentKey),
        expandedNodes,
      };
    }

    if (current.time >= maxTime) {
      continue;
    }

    for (const candidate of getCandidates(current.cell, size)) {
      const nextTime = current.time + 1;
      const candidateKey = cellKey(candidate);

      if (
        obstacles.has(candidateKey) ||
        reservations.isVertexReserved(candidate, nextTime) ||
        reservations.hasEdgeConflict(current.cell, candidate, nextTime)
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

  return { found: false, path: [], expandedNodes };
}

export function runPrioritizedSearch(
  input: PrioritizedSearchInput,
): PrioritizedSearchResult {
  const { rows, cols, agents, obstacles } = input;
  const maxTime = input.maxTime ?? rows * cols + agents.length * 12;
  const reservations = new ReservationTable();
  const plannedAgents: PlannedAgent[] = [];

  for (const agent of agents) {
    const result = runTimedAStar(
      agent,
      { rows, cols },
      obstacles,
      reservations,
      maxTime,
    );

    plannedAgents.push({
      agentId: agent.id,
      name: agent.name,
      color: agent.color,
      found: result.found,
      path: result.path,
      expandedNodes: result.expandedNodes,
    });

    if (result.found) {
      reservations.reservePath(result.path, maxTime);
    }
  }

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
