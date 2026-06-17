import { describe, expect, it } from 'vitest';
import { createAgentDiagnostics, countWaitActions } from '../src/algorithms/diagnostics';
import type { Agent, PathConflict, PlannedAgent } from '../src/algorithms/types';

const agents: Agent[] = [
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
    start: { row: 2, col: 0 },
    goal: { row: 2, col: 2 },
  },
];

describe('agent diagnostics', () => {
  it('counts wait actions', () => {
    expect(
      countWaitActions([
        { row: 0, col: 0 },
        { row: 0, col: 0 },
        { row: 0, col: 1 },
      ]),
    ).toBe(1);
  });

  it('calculates per-agent diagnostics', () => {
    const plannedAgents: PlannedAgent[] = [
      {
        agentId: 'a1',
        name: 'Agent 1',
        color: '#2563eb',
        found: true,
        path: [
          { row: 0, col: 0 },
          { row: 0, col: 0 },
          { row: 0, col: 1 },
          { row: 0, col: 2 },
        ],
        expandedNodes: 4,
      },
      {
        agentId: 'a2',
        name: 'Agent 2',
        color: '#dc2626',
        found: false,
        path: [],
        expandedNodes: 2,
      },
    ];
    const conflicts: PathConflict[] = [
      {
        id: 'c1',
        type: 'vertex',
        timestep: 2,
        agentIds: ['a1'],
        cells: [{ row: 0, col: 1 }],
        description: 'demo',
      },
    ];

    const diagnostics = createAgentDiagnostics(agents, plannedAgents, conflicts);

    expect(diagnostics[0]).toMatchObject({
      priority: 1,
      solved: true,
      pathLength: 3,
      waitCount: 1,
      finalTimestep: 3,
      conflictCount: 1,
      status: 'Solved',
    });
    expect(diagnostics[1]).toMatchObject({
      priority: 2,
      solved: false,
      pathLength: 0,
      waitCount: 0,
      finalTimestep: null,
      conflictCount: 0,
      status: 'Failed to find path under current reservations.',
    });
  });
});
