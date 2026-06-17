import { describe, expect, it } from 'vitest';
import {
  SCENARIO_SCHEMA_VERSION,
  parseScenarioJson,
  serializeScenario,
} from '../src/utils/scenarioIO';

const agent = {
  id: 'a1',
  name: 'Agent 1',
  color: '#2563eb',
  start: { row: 0, col: 0 },
  goal: { row: 1, col: 1 },
};

describe('scenarioIO', () => {
  it('serializes scenario state with a schema version', () => {
    const serialized = serializeScenario({
      name: 'Test Scenario',
      grid: { rows: 20, cols: 20 },
      obstacles: new Set(['2,3']),
      agents: [agent],
    });

    expect(serialized.schemaVersion).toBe(SCENARIO_SCHEMA_VERSION);
    expect(serialized.name).toBe('Test Scenario');
    expect(serialized.obstacles).toEqual([{ row: 2, col: 3 }]);
  });

  it('parses a valid scenario JSON file', () => {
    const result = parseScenarioJson(
      JSON.stringify({
        schemaVersion: SCENARIO_SCHEMA_VERSION,
        name: 'Imported',
        grid: { rows: 20, cols: 20 },
        obstacles: [{ row: 2, col: 3 }],
        agents: [agent],
      }),
    );

    expect(result.ok).toBe(true);
    expect(result.ok && result.scenario.name).toBe('Imported');
  });

  it('rejects invalid JSON', () => {
    const result = parseScenarioJson('{not json');

    expect(result.ok).toBe(false);
  });

  it('rejects scenarios without valid agents', () => {
    const result = parseScenarioJson(
      JSON.stringify({
        schemaVersion: SCENARIO_SCHEMA_VERSION,
        grid: { rows: 20, cols: 20 },
        obstacles: [],
        agents: [{ id: 'bad' }],
      }),
    );

    expect(result.ok).toBe(false);
  });

  it('rejects starts and goals outside the grid', () => {
    const result = parseScenarioJson(
      JSON.stringify({
        schemaVersion: SCENARIO_SCHEMA_VERSION,
        grid: { rows: 2, cols: 2 },
        obstacles: [],
        agents: [
          {
            ...agent,
            start: { row: 9, col: 0 },
          },
        ],
      }),
    );

    expect(result.ok).toBe(false);
    expect(!result.ok && result.error).toContain('outside the grid');
  });

  it('rejects obstacles outside the grid', () => {
    const result = parseScenarioJson(
      JSON.stringify({
        schemaVersion: SCENARIO_SCHEMA_VERSION,
        grid: { rows: 2, cols: 2 },
        obstacles: [{ row: 9, col: 9 }],
        agents: [agent],
      }),
    );

    expect(result.ok).toBe(false);
    expect(!result.ok && result.error).toContain('outside the grid');
  });

  it('rejects agent starts or goals on obstacles', () => {
    const result = parseScenarioJson(
      JSON.stringify({
        schemaVersion: SCENARIO_SCHEMA_VERSION,
        grid: { rows: 20, cols: 20 },
        obstacles: [{ row: 0, col: 0 }],
        agents: [agent],
      }),
    );

    expect(result.ok).toBe(false);
    expect(!result.ok && result.error).toContain('on an obstacle');
  });

  it('rejects duplicate starts and duplicate goals', () => {
    const duplicateStart = parseScenarioJson(
      JSON.stringify({
        schemaVersion: SCENARIO_SCHEMA_VERSION,
        grid: { rows: 20, cols: 20 },
        obstacles: [],
        agents: [
          agent,
          {
            ...agent,
            id: 'a2',
            goal: { row: 2, col: 2 },
          },
        ],
      }),
    );
    const duplicateGoal = parseScenarioJson(
      JSON.stringify({
        schemaVersion: SCENARIO_SCHEMA_VERSION,
        grid: { rows: 20, cols: 20 },
        obstacles: [],
        agents: [
          agent,
          {
            ...agent,
            id: 'a2',
            start: { row: 2, col: 2 },
          },
        ],
      }),
    );

    expect(duplicateStart.ok).toBe(false);
    expect(duplicateGoal.ok).toBe(false);
  });

  it('rejects missing agent ids and malformed cells', () => {
    const missingId = parseScenarioJson(
      JSON.stringify({
        schemaVersion: SCENARIO_SCHEMA_VERSION,
        grid: { rows: 20, cols: 20 },
        obstacles: [],
        agents: [{ ...agent, id: '' }],
      }),
    );
    const malformedCell = parseScenarioJson(
      JSON.stringify({
        schemaVersion: SCENARIO_SCHEMA_VERSION,
        grid: { rows: 20, cols: 20 },
        obstacles: [{ row: 'x', col: 1 }],
        agents: [agent],
      }),
    );

    expect(missingId.ok).toBe(false);
    expect(malformedCell.ok).toBe(false);
  });
});
