import type { Agent, Cell, ScenarioDefinition } from '../algorithms/types';

const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0891b2'];

function agent(index: number, start: Cell, goal: Cell): Agent {
  return {
    id: `agent-${index + 1}`,
    name: `Agent ${index + 1}`,
    color: COLORS[index % COLORS.length],
    start,
    goal,
  };
}

function cellsFromRows(rows: number[]): Cell[] {
  return rows.flatMap((row) =>
    Array.from({ length: 20 }, (_, col) => ({ row, col })),
  );
}

function uniqueCells(cells: Cell[]): Cell[] {
  const seen = new Set<string>();
  const unique: Cell[] = [];

  for (const cell of cells) {
    const key = `${cell.row},${cell.col}`;

    if (!seen.has(key)) {
      seen.add(key);
      unique.push(cell);
    }
  }

  return unique;
}

function warehouseShelves(): Cell[] {
  const shelves: Cell[] = [];

  for (const col of [3, 4, 8, 9, 13, 14]) {
    for (let row = 2; row <= 17; row += 1) {
      if ([5, 10, 15].includes(row)) {
        continue;
      }

      shelves.push({ row, col });
    }
  }

  return shelves;
}

export const SCENARIO_PRESETS: ScenarioDefinition[] = [
  {
    name: 'Empty Swap',
    description: 'Two agents swap adjacent cells in open space, producing a crisp edge conflict under Independent A*.',
    rows: 20,
    cols: 20,
    obstacles: [],
    agents: [
      agent(0, { row: 9, col: 8 }, { row: 9, col: 9 }),
      agent(1, { row: 9, col: 9 }, { row: 9, col: 8 }),
    ],
  },
  {
    name: 'Narrow Corridor',
    description: 'Three agents navigate a one-cell corridor through two blocked rooms, showing bottleneck behavior.',
    rows: 20,
    cols: 20,
    obstacles: uniqueCells([
      ...cellsFromRows([7, 12]).filter((cell) => cell.col !== 10),
      ...Array.from({ length: 5 }, (_, index) => ({ row: 8 + index, col: 5 })),
      ...Array.from({ length: 5 }, (_, index) => ({ row: 8 + index, col: 15 })),
    ]),
    agents: [
      agent(0, { row: 9, col: 2 }, { row: 10, col: 17 }),
      agent(1, { row: 10, col: 17 }, { row: 9, col: 2 }),
      agent(2, { row: 11, col: 2 }, { row: 8, col: 17 }),
    ],
  },
  {
    name: 'Vertex Conflict Demo',
    description: 'Two shortest paths arrive at the center cell on the same timestep under Independent A*.',
    rows: 20,
    cols: 20,
    obstacles: [],
    agents: [
      agent(0, { row: 9, col: 6 }, { row: 9, col: 12 }),
      agent(1, { row: 6, col: 9 }, { row: 12, col: 9 }),
    ],
  },
  {
    name: 'Warehouse Grid',
    description: 'Shelf-like obstacle aisles with four agents crossing through warehouse lanes.',
    rows: 20,
    cols: 20,
    obstacles: warehouseShelves(),
    agents: [
      agent(0, { row: 1, col: 1 }, { row: 18, col: 18 }),
      agent(1, { row: 18, col: 1 }, { row: 1, col: 18 }),
      agent(2, { row: 4, col: 6 }, { row: 16, col: 12 }),
      agent(3, { row: 16, col: 17 }, { row: 3, col: 2 }),
    ],
  },
  {
    name: 'Prioritized Success',
    description: 'Independent A* creates conflicts, while Prioritized Search uses waits and detours to coordinate.',
    rows: 20,
    cols: 20,
    obstacles: uniqueCells([
      ...cellsFromRows([8, 11]).filter((cell) => ![8, 9, 10, 11].includes(cell.col)),
    ]),
    agents: [
      agent(0, { row: 9, col: 4 }, { row: 9, col: 15 }),
      agent(1, { row: 9, col: 15 }, { row: 9, col: 4 }),
      agent(2, { row: 6, col: 10 }, { row: 13, col: 10 }),
    ],
  },
  {
    name: 'Impossible or Hard Case',
    description: 'A constrained chamber can cause lower-priority agents to fail under baseline reservations.',
    rows: 20,
    cols: 20,
    obstacles: uniqueCells([
      ...Array.from({ length: 20 }, (_, col) => ({ row: 8, col })),
      ...Array.from({ length: 20 }, (_, col) => ({ row: 12, col })),
      ...Array.from({ length: 5 }, (_, rowOffset) => ({ row: 8 + rowOffset, col: 7 })),
      ...Array.from({ length: 5 }, (_, rowOffset) => ({ row: 8 + rowOffset, col: 13 })),
    ]).filter((cell) => !(cell.row === 10 && [7, 8, 9, 10, 11, 12, 13].includes(cell.col))),
    agents: [
      agent(0, { row: 10, col: 8 }, { row: 10, col: 12 }),
      agent(1, { row: 10, col: 12 }, { row: 10, col: 8 }),
      agent(2, { row: 10, col: 9 }, { row: 10, col: 11 }),
    ],
  },
];
