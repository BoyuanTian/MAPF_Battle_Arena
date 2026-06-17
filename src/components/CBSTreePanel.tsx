import type { CBSNode } from '../algorithms/types';

type CBSTreePanelProps = {
  nodes: CBSNode[];
};

export function CBSTreePanel({ nodes }: CBSTreePanelProps) {
  return (
    <section className="panel cbs-tree-panel" aria-label="CBS constraint tree">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">CBS tree</p>
          <h2>{nodes.length === 0 ? 'Not run' : `${nodes.length} nodes`}</h2>
        </div>
      </div>

      {nodes.length === 0 ? (
        <p className="empty-state">
          Select CBS and run the planner to inspect the constraint nodes it
          explores while resolving conflicts.
        </p>
      ) : (
        <div className="cbs-node-list">
          {nodes.map((node) => (
            <div className={`cbs-node-row ${node.status}`} key={node.id}>
              <strong>#{node.id}</strong>
              <span>parent {node.parentId ?? '-'}</span>
              <span>depth {node.depth}</span>
              <span>cost {node.cost}</span>
              <span>constraints {node.constraints.length}</span>
              <span>conflicts {node.conflicts.length}</span>
              <em>{node.status}</em>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
