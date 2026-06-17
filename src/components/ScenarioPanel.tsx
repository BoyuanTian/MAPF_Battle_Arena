import { Download, Upload } from 'lucide-react';
import type { ScenarioDefinition } from '../algorithms/types';

type ScenarioPanelProps = {
  presets: ScenarioDefinition[];
  currentScenarioName: string;
  importError: string | null;
  onExport: () => void;
  onImportClick: () => void;
  onLoadPreset: (scenario: ScenarioDefinition) => void;
};

export function ScenarioPanel({
  presets,
  currentScenarioName,
  importError,
  onExport,
  onImportClick,
  onLoadPreset,
}: ScenarioPanelProps) {
  return (
    <section className="panel scenario-panel" aria-label="Scenario presets">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Scenarios</p>
          <h2>{currentScenarioName}</h2>
        </div>
      </div>

      <p className="panel-note">Loading a preset replaces the current grid and agents.</p>

      <div className="scenario-actions">
        <button onClick={onExport} type="button">
          <Download aria-hidden="true" size={18} />
          <span>Export Scenario</span>
        </button>
        <button onClick={onImportClick} type="button">
          <Upload aria-hidden="true" size={18} />
          <span>Import Scenario</span>
        </button>
      </div>

      {importError ? <p className="import-error">{importError}</p> : null}

      <div className="scenario-list">
        {presets.map((scenario) => (
          <button
            className="scenario-row"
            key={scenario.name}
            onClick={() => onLoadPreset(scenario)}
            type="button"
          >
            <strong>{scenario.name}</strong>
            <small>{scenario.description}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
