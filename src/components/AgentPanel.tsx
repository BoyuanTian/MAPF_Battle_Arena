import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { Agent } from '../algorithms/types';

type AgentPanelProps = {
  agents: Agent[];
  selectedAgentId: string;
  onAddAgent: () => void;
  onDeleteAgent: (agentId: string) => void;
  onMoveAgentDown: (agentId: string) => void;
  onMoveAgentUp: (agentId: string) => void;
  onSelectAgent: (agentId: string) => void;
};

export function AgentPanel({
  agents,
  selectedAgentId,
  onAddAgent,
  onDeleteAgent,
  onMoveAgentDown,
  onMoveAgentUp,
  onSelectAgent,
}: AgentPanelProps) {
  const selectedIndex = agents.findIndex((agent) => agent.id === selectedAgentId);

  return (
    <section className="panel agent-panel" aria-label="Agent editor">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Agents</p>
          <h2>Priority order</h2>
        </div>
        <button className="icon-action" onClick={onAddAgent} type="button">
          <Plus aria-hidden="true" size={18} />
          <span>Add</span>
        </button>
      </div>

      <p className="panel-note">Priority order only affects Prioritized Search.</p>

      <div className="agent-list">
        {agents.map((agent, index) => (
          <div
            className={`agent-row ${agent.id === selectedAgentId ? 'is-active' : ''}`}
            key={agent.id}
          >
            <button
              className="agent-select"
              onClick={() => onSelectAgent(agent.id)}
              type="button"
            >
              <span className="agent-color" style={{ background: agent.color }} />
              <span className="agent-meta">
                <strong>{agent.name}</strong>
                <small>Priority {index + 1}</small>
              </span>
              <span className="agent-cells">
                {agent.start ? `${agent.start.row + 1},${agent.start.col + 1}` : '--'}
                {' -> '}
                {agent.goal ? `${agent.goal.row + 1},${agent.goal.col + 1}` : '--'}
              </span>
            </button>
          </div>
        ))}
      </div>

      <div className="priority-actions">
        <button
          disabled={selectedIndex <= 0}
          onClick={() => onMoveAgentUp(selectedAgentId)}
          type="button"
        >
          <ArrowUp aria-hidden="true" size={18} />
          <span>Move up</span>
        </button>
        <button
          disabled={selectedIndex < 0 || selectedIndex >= agents.length - 1}
          onClick={() => onMoveAgentDown(selectedAgentId)}
          type="button"
        >
          <ArrowDown aria-hidden="true" size={18} />
          <span>Move down</span>
        </button>
      </div>

      <button
        className="danger-action"
        disabled={agents.length <= 1}
        onClick={() => onDeleteAgent(selectedAgentId)}
        type="button"
      >
        <Trash2 aria-hidden="true" size={18} />
        <span>Delete selected</span>
      </button>
    </section>
  );
}
