import type { Agent, Cell, GridSize, ScenarioDefinition } from '../algorithms/types';
import { cellKey, isInsideGrid } from './grid';

export const SCENARIO_SCHEMA_VERSION = 1;

export type SerializedScenario = {
  schemaVersion: number;
  name: string;
  description?: string;
  grid: GridSize;
  obstacles: Cell[];
  agents: Agent[];
};

export type ScenarioParseResult =
  | { ok: true; scenario: ScenarioDefinition }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCell(value: unknown): value is Cell {
  return (
    isRecord(value) &&
    Number.isInteger(value.row) &&
    Number.isInteger(value.col)
  );
}

function cellLabel(cell: Cell): string {
  return `${cell.row},${cell.col}`;
}

function normalizeCells(cells: Cell[], grid: GridSize): Cell[] {
  const seen = new Set<string>();
  const normalized: Cell[] = [];

  for (const cell of cells) {
    if (!isInsideGrid(cell, grid)) {
      continue;
    }

    const key = cellKey(cell);

    if (!seen.has(key)) {
      seen.add(key);
      normalized.push(cell);
    }
  }

  return normalized;
}

function validateAgent(
  value: unknown,
  index: number,
  grid: GridSize,
): { ok: true; agent: Agent } | { ok: false; error: string } {
  if (!isRecord(value)) {
    return { ok: false, error: `Agent ${index + 1} must be an object.` };
  }

  if (typeof value.id !== 'string' || !value.id.trim()) {
    return { ok: false, error: `Agent ${index + 1} is missing a valid id.` };
  }

  const start = value.start;
  const goal = value.goal;

  if (!isCell(start)) {
    return { ok: false, error: `Agent ${value.id} has a malformed start cell.` };
  }

  if (!isCell(goal)) {
    return { ok: false, error: `Agent ${value.id} has a malformed goal cell.` };
  }

  if (!isInsideGrid(start, grid)) {
    return { ok: false, error: `Agent ${value.id} start is outside the grid.` };
  }

  if (!isInsideGrid(goal, grid)) {
    return { ok: false, error: `Agent ${value.id} goal is outside the grid.` };
  }

  return {
    ok: true,
    agent: {
      id: value.id,
      name:
        typeof value.name === 'string' && value.name.trim()
          ? value.name
          : `Agent ${index + 1}`,
      color:
        typeof value.color === 'string' && value.color.trim()
          ? value.color
          : '#2563eb',
      start,
      goal,
    },
  };
}

export function serializeScenario(input: {
  name?: string;
  description?: string;
  grid: GridSize;
  obstacles: Set<string> | Cell[];
  agents: Agent[];
}): SerializedScenario {
  const obstacleCells = Array.isArray(input.obstacles)
    ? input.obstacles
    : Array.from(input.obstacles).map((key) => {
        const [row, col] = key.split(',').map(Number);
        return { row, col };
      });

  return {
    schemaVersion: SCENARIO_SCHEMA_VERSION,
    name: input.name?.trim() || 'Custom Scenario',
    description: input.description,
    grid: input.grid,
    obstacles: normalizeCells(obstacleCells, input.grid),
    agents: input.agents,
  };
}

export function parseScenarioJson(json: string): ScenarioParseResult {
  let parsed: unknown;

  try {
    parsed = JSON.parse(json);
  } catch {
    return { ok: false, error: 'The selected file is not valid JSON.' };
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: 'Scenario file must contain a JSON object.' };
  }

  if (parsed.schemaVersion !== SCENARIO_SCHEMA_VERSION) {
    return { ok: false, error: 'Unsupported scenario schema version.' };
  }

  if (!isRecord(parsed.grid)) {
    return { ok: false, error: 'Scenario is missing a valid grid object.' };
  }

  const rows = parsed.grid.rows;
  const cols = parsed.grid.cols;

  if (
    typeof rows !== 'number' ||
    typeof cols !== 'number' ||
    !Number.isInteger(rows) ||
    !Number.isInteger(cols) ||
    rows <= 0 ||
    cols <= 0
  ) {
    return { ok: false, error: 'Scenario grid rows and columns must be positive integers.' };
  }

  const grid: GridSize = { rows, cols };

  if (!Array.isArray(parsed.obstacles)) {
    return { ok: false, error: 'Scenario obstacles must be an array.' };
  }

  const malformedObstacleIndex = parsed.obstacles.findIndex((obstacle) => !isCell(obstacle));

  if (malformedObstacleIndex >= 0) {
    return {
      ok: false,
      error: `Obstacle ${malformedObstacleIndex + 1} has malformed cell coordinates.`,
    };
  }

  const outsideObstacle = parsed.obstacles.find(
    (obstacle): obstacle is Cell => isCell(obstacle) && !isInsideGrid(obstacle, grid),
  );

  if (outsideObstacle) {
    return {
      ok: false,
      error: `Obstacle ${cellLabel(outsideObstacle)} is outside the grid.`,
    };
  }

  if (!Array.isArray(parsed.agents) || parsed.agents.length === 0) {
    return { ok: false, error: 'Scenario must include at least one agent.' };
  }

  const agentResults = parsed.agents.map((value, index) => validateAgent(value, index, grid));
  const invalidAgent = agentResults.find((result) => !result.ok);

  if (invalidAgent && !invalidAgent.ok) {
    return { ok: false, error: invalidAgent.error };
  }

  const obstacles = normalizeCells(parsed.obstacles, grid);
  const obstacleKeys = new Set(obstacles.map(cellKey));
  const agents = agentResults.map((result) => {
    if (!result.ok) {
      throw new Error('Unexpected invalid agent after validation.');
    }

    return result.agent;
  });
  const agentIds = new Set<string>();
  const startKeys = new Set<string>();
  const goalKeys = new Set<string>();

  for (const agent of agents) {
    if (agentIds.has(agent.id)) {
      return { ok: false, error: `Duplicate agent id ${agent.id}.` };
    }

    agentIds.add(agent.id);

    if (agent.start && obstacleKeys.has(cellKey(agent.start))) {
      return { ok: false, error: `Agent ${agent.id} start is on an obstacle.` };
    }

    if (agent.goal && obstacleKeys.has(cellKey(agent.goal))) {
      return { ok: false, error: `Agent ${agent.id} goal is on an obstacle.` };
    }

    if (agent.start) {
      const key = cellKey(agent.start);

      if (startKeys.has(key)) {
        return { ok: false, error: `Duplicate agent start at ${key}.` };
      }

      startKeys.add(key);
    }

    if (agent.goal) {
      const key = cellKey(agent.goal);

      if (goalKeys.has(key)) {
        return { ok: false, error: `Duplicate agent goal at ${key}.` };
      }

      goalKeys.add(key);
    }
  }

  return {
    ok: true,
    scenario: {
      name: typeof parsed.name === 'string' && parsed.name.trim()
        ? parsed.name
        : 'Imported Scenario',
      description:
        typeof parsed.description === 'string'
          ? parsed.description
          : 'Imported from a scenario JSON file.',
      rows: grid.rows,
      cols: grid.cols,
      obstacles,
      agents,
    },
  };
}
