import {
  Ban,
  Bot,
  Eraser,
  Flag,
  MapPin,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { PlanningMode } from '../algorithms/types';

export type EditorMode = 'obstacle' | 'start' | 'goal' | 'erase';

type ControlPanelProps = {
  mode: EditorMode;
  planningMode: PlanningMode;
  isAnimating: boolean;
  canRun: boolean;
  onModeChange: (mode: EditorMode) => void;
  onPlanningModeChange: (mode: PlanningMode) => void;
  onRun: () => void;
  onResetAnimation: () => void;
  onClearObstacles: () => void;
  onClearAll: () => void;
};

const modes: Array<{
  id: EditorMode;
  label: string;
  icon: typeof Ban;
}> = [
  { id: 'obstacle', label: 'Add obstacle', icon: Ban },
  { id: 'start', label: 'Set start', icon: MapPin },
  { id: 'goal', label: 'Set goal', icon: Flag },
  { id: 'erase', label: 'Erase', icon: Eraser },
];

export function ControlPanel({
  mode,
  planningMode,
  isAnimating,
  canRun,
  onModeChange,
  onPlanningModeChange,
  onRun,
  onResetAnimation,
  onClearObstacles,
  onClearAll,
}: ControlPanelProps) {
  return (
    <section className="panel control-panel" aria-label="Pathfinding controls">
      <div>
        <p className="eyebrow">Planner</p>
        <div className="segmented-control" role="group" aria-label="Planning mode">
          <button
            className={planningMode === 'independent' ? 'is-active' : ''}
            onClick={() => onPlanningModeChange('independent')}
            type="button"
          >
            Independent A*
          </button>
          <button
            className={planningMode === 'prioritized' ? 'is-active' : ''}
            onClick={() => onPlanningModeChange('prioritized')}
            type="button"
          >
            Prioritized
          </button>
          <button
            className={planningMode === 'cbs' ? 'is-active' : ''}
            onClick={() => onPlanningModeChange('cbs')}
            type="button"
          >
            CBS
          </button>
        </div>
        <p className="planner-note">
          Independent A* ignores other agents. Prioritized Search follows agent
          order. CBS resolves conflicts with constraints.
        </p>
      </div>

      <div>
        <p className="eyebrow">Editor mode</p>
        <div className="mode-grid">
          {modes.map(({ id, label, icon: Icon }) => (
            <button
              className={`mode-button ${mode === id ? 'is-active' : ''}`}
              key={id}
              onClick={() => onModeChange(id)}
              type="button"
            >
              <Icon aria-hidden="true" size={18} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="button-stack">
        <button
          className="primary-action"
          disabled={!canRun || isAnimating}
          onClick={onRun}
          type="button"
        >
          <Play aria-hidden="true" size={18} />
          <span>Run planner</span>
        </button>
        <button onClick={onResetAnimation} type="button">
          <RotateCcw aria-hidden="true" size={18} />
          <span>Reset animation</span>
        </button>
        <button onClick={onClearObstacles} type="button">
          <Trash2 aria-hidden="true" size={18} />
          <span>Clear obstacles</span>
        </button>
        <button onClick={onClearAll} type="button">
          <Bot aria-hidden="true" size={18} />
          <span>Clear all</span>
        </button>
      </div>
    </section>
  );
}
