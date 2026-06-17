import type { AgentDiagnostic } from '../algorithms/types';

function formatCell(cell: AgentDiagnostic['start']): string {
  return cell ? `${cell.row + 1},${cell.col + 1}` : '--';
}

type DiagnosticsPanelProps = {
  diagnostics: AgentDiagnostic[];
};

export function DiagnosticsPanel({ diagnostics }: DiagnosticsPanelProps) {
  return (
    <section className="panel diagnostics-panel" aria-label="Per-agent diagnostics">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Diagnostics</p>
          <h2>Per agent</h2>
        </div>
      </div>

      <div className="diagnostic-list">
        {diagnostics.map((diagnostic) => (
          <article
            className={`diagnostic-row ${diagnostic.solved ? 'is-solved' : 'is-failed'}`}
            key={diagnostic.agentId}
          >
            <div className="diagnostic-title">
              <span className="agent-color" style={{ background: diagnostic.color }} />
              <strong>{diagnostic.name}</strong>
              <span>Priority {diagnostic.priority}</span>
            </div>
            <p>{diagnostic.status}</p>
            <dl>
              <div>
                <dt>Path</dt>
                <dd>{diagnostic.pathLength}</dd>
              </div>
              <div>
                <dt>Waits</dt>
                <dd>{diagnostic.waitCount}</dd>
              </div>
              <div>
                <dt>Final</dt>
                <dd>{diagnostic.finalTimestep ?? '--'}</dd>
              </div>
              <div>
                <dt>Conflicts</dt>
                <dd>{diagnostic.conflictCount}</dd>
              </div>
              <div>
                <dt>Start</dt>
                <dd>{formatCell(diagnostic.start)}</dd>
              </div>
              <div>
                <dt>Goal</dt>
                <dd>{formatCell(diagnostic.goal)}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}
