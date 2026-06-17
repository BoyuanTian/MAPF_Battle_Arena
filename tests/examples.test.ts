import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseScenarioJson } from '../src/utils/scenarioIO';

const examplesDir = join(process.cwd(), 'examples');

describe('example scenarios', () => {
  it('all example JSON files import successfully', () => {
    const files = readdirSync(examplesDir).filter((file) => file.endsWith('.json'));

    expect(files).toEqual(
      expect.arrayContaining([
        'empty-swap.json',
        'vertex-conflict-demo.json',
        'narrow-corridor.json',
        'warehouse-grid.json',
        'prioritized-success.json',
      ]),
    );

    for (const file of files) {
      const result = parseScenarioJson(readFileSync(join(examplesDir, file), 'utf8'));

      expect(result.ok, file).toBe(true);
    }
  });
});
