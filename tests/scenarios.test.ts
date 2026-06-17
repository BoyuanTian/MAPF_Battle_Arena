import { describe, expect, it } from 'vitest';
import { SCENARIO_PRESETS } from '../src/scenarios/presets';
import { cellKey, isInsideGrid } from '../src/utils/grid';

describe('SCENARIO_PRESETS', () => {
  it('includes the required built-in scenarios', () => {
    expect(SCENARIO_PRESETS.map((scenario) => scenario.name)).toEqual(
      expect.arrayContaining([
        'Empty Swap',
        'Narrow Corridor',
        'Vertex Conflict Demo',
        'Warehouse Grid',
        'Prioritized Success',
        'Impossible or Hard Case',
      ]),
    );
  });

  it('keeps obstacles and agent endpoints inside each grid', () => {
    for (const scenario of SCENARIO_PRESETS) {
      const size = { rows: scenario.rows, cols: scenario.cols };
      const obstacleKeys = new Set(scenario.obstacles.map(cellKey));

      expect(scenario.agents.length).toBeGreaterThan(0);
      expect(obstacleKeys.size).toBe(scenario.obstacles.length);

      for (const obstacle of scenario.obstacles) {
        expect(isInsideGrid(obstacle, size)).toBe(true);
      }

      for (const agent of scenario.agents) {
        expect(agent.start && isInsideGrid(agent.start, size)).toBe(true);
        expect(agent.goal && isInsideGrid(agent.goal, size)).toBe(true);
        expect(agent.start && obstacleKeys.has(cellKey(agent.start))).toBe(false);
        expect(agent.goal && obstacleKeys.has(cellKey(agent.goal))).toBe(false);
      }
    }
  });
});
