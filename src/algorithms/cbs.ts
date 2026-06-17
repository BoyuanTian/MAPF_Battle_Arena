import { detectConflicts } from './conflicts';
import { runConstrainedAStar } from './constrainedAStar';
import type {
  Agent,
  CBSConstraint,
  CBSMetadata,
  CBSNode,
  Cell,
  PathConflict,
  PlannedAgent,
  PrioritizedSearchInput,
  PrioritizedSearchResult,
} from './types';

export type CBSOptions = {
  maxHighLevelNodes?: number;
  maxLowLevelExpansions?: number;
  maxPlanningTimeMs?: number;
  maxTimestep?: number;
};

type CBSInternalNode = CBSNode & {
  constraints: CBSConstraint[];
};

const DEFAULT_OPTIONS: Required<CBSOptions> = {
  maxHighLevelNodes: 200,
  maxLowLevelExpansions: 3000,
  maxPlanningTimeMs: 1200,
  maxTimestep: 80,
};

function sameCell(a: Cell, b: Cell): boolean {
  return a.row === b.row && a.col === b.col;
}

function getPositionAt(path: Cell[], timestep: number): Cell {
  return path[Math.min(timestep, path.length - 1)];
}

function calculateCost(paths: PlannedAgent[]): number {
  return paths.reduce(
    (total, agent) => total + (agent.found ? Math.max(agent.path.length - 1, 0) : 0),
    0,
  );
}

function calculateMakespan(paths: PlannedAgent[]): number {
  return paths.reduce(
    (longest, agent) => Math.max(longest, agent.found ? agent.path.length - 1 : 0),
    0,
  );
}

function cloneNodeForTree(node: CBSInternalNode): CBSNode {
  return {
    id: node.id,
    parentId: node.parentId,
    constraints: node.constraints,
    paths: node.paths,
    cost: node.cost,
    makespan: node.makespan,
    conflicts: node.conflicts,
    depth: node.depth,
    status: node.status,
  };
}

function upsertTreeNode(tree: CBSNode[], node: CBSInternalNode): void {
  const index = tree.findIndex((item) => item.id === node.id);
  const snapshot = cloneNodeForTree(node);

  if (index >= 0) {
    tree[index] = snapshot;
    return;
  }

  tree.push(snapshot);
}

function createPlannedAgent(
  agent: Agent,
  path: Cell[],
  found: boolean,
  expandedNodes: number,
): PlannedAgent {
  return {
    agentId: agent.id,
    name: agent.name,
    color: agent.color,
    found,
    path,
    expandedNodes,
  };
}

function createResult(
  input: PrioritizedSearchInput,
  paths: PlannedAgent[],
  metadata: CBSMetadata,
): PrioritizedSearchResult {
  const solvedAgents = paths.filter((agent) => agent.found).length;
  const failedAgents = input.agents.length - solvedAgents;

  return {
    found: failedAgents === 0 && detectConflicts(paths).length === 0 && paths.length > 0,
    agents: paths,
    totalPathCost: calculateCost(paths),
    makespan: calculateMakespan(paths),
    solvedAgents,
    failedAgents,
    expandedNodes: metadata.lowLevelExpansions,
    cbs: metadata,
  };
}

function planAgent(
  input: PrioritizedSearchInput,
  agent: Agent,
  constraints: CBSConstraint[],
  options: Required<CBSOptions>,
) {
  return runConstrainedAStar({
    rows: input.rows,
    cols: input.cols,
    agent,
    obstacles: input.obstacles,
    constraints,
    maxTimestep: options.maxTimestep,
    maxExpansions: options.maxLowLevelExpansions,
  });
}

function planAllAgents(
  input: PrioritizedSearchInput,
  constraints: CBSConstraint[],
  options: Required<CBSOptions>,
) {
  let lowLevelExpansions = 0;
  let limitReached = false;
  const paths: PlannedAgent[] = [];

  for (const agent of input.agents) {
    const result = planAgent(input, agent, constraints, options);
    lowLevelExpansions += result.expandedNodes;
    limitReached = limitReached || result.limitReached;
    paths.push(createPlannedAgent(agent, result.path, result.found, result.expandedNodes));

    if (!result.found) {
      return { paths, lowLevelExpansions, limitReached, failedAgentId: agent.id };
    }
  }

  return { paths, lowLevelExpansions, limitReached, failedAgentId: null };
}

function buildConstraintForConflict(
  conflict: PathConflict,
  agentId: string,
  paths: PlannedAgent[],
): CBSConstraint {
  if (conflict.type === 'vertex') {
    return {
      type: 'vertex',
      agentId,
      timestep: conflict.timestep,
      cell: conflict.cells[0],
    };
  }

  const agentPath = paths.find((path) => path.agentId === agentId)?.path ?? [];
  const from = getPositionAt(agentPath, conflict.timestep - 1);
  const to = getPositionAt(agentPath, conflict.timestep);

  return {
    type: 'edge',
    agentId,
    timestep: conflict.timestep,
    from,
    to,
  };
}

function hasDuplicateConstraint(constraints: CBSConstraint[], next: CBSConstraint): boolean {
  return constraints.some((constraint) => {
    if (
      constraint.type !== next.type ||
      constraint.agentId !== next.agentId ||
      constraint.timestep !== next.timestep
    ) {
      return false;
    }

    if (constraint.type === 'vertex' && next.type === 'vertex') {
      return sameCell(constraint.cell, next.cell);
    }

    if (constraint.type === 'edge' && next.type === 'edge') {
      return sameCell(constraint.from, next.from) && sameCell(constraint.to, next.to);
    }

    return false;
  });
}

function sortOpenList(openList: CBSInternalNode[]): void {
  openList.sort(
    (a, b) =>
      a.cost - b.cost ||
      a.conflicts.length - b.conflicts.length ||
      a.makespan - b.makespan ||
      a.id - b.id,
  );
}

export function runCBS(
  input: PrioritizedSearchInput,
  rawOptions: CBSOptions = {},
): PrioritizedSearchResult {
  const options = { ...DEFAULT_OPTIONS, ...rawOptions };
  const startedAt = performance.now();
  const tree: CBSNode[] = [];
  let nextNodeId = 1;
  let highLevelNodesExpanded = 0;
  let lowLevelExpansions = 0;
  let limitReached = false;

  const rootPlan = planAllAgents(input, [], options);
  lowLevelExpansions += rootPlan.lowLevelExpansions;

  if (rootPlan.failedAgentId || rootPlan.limitReached) {
    const metadata: CBSMetadata = {
      highLevelNodesExpanded: 0,
      lowLevelExpansions,
      finalConstraintCount: 0,
      limitReached: rootPlan.limitReached,
      message: rootPlan.limitReached
        ? 'CBS reached the low-level expansion limit before finding initial paths.'
        : 'CBS could not find an initial path for every agent.',
      tree,
    };

    return createResult(input, rootPlan.paths, metadata);
  }

  const root: CBSInternalNode = {
    id: nextNodeId,
    parentId: null,
    constraints: [],
    paths: rootPlan.paths,
    cost: calculateCost(rootPlan.paths),
    makespan: calculateMakespan(rootPlan.paths),
    conflicts: detectConflicts(rootPlan.paths),
    depth: 0,
    status: 'open',
  };
  nextNodeId += 1;
  const openList: CBSInternalNode[] = [root];
  upsertTreeNode(tree, root);

  while (openList.length > 0) {
    if (highLevelNodesExpanded >= options.maxHighLevelNodes) {
      limitReached = true;
      break;
    }

    if (performance.now() - startedAt > options.maxPlanningTimeMs) {
      limitReached = true;
      break;
    }

    sortOpenList(openList);
    const node = openList.shift();

    if (!node) {
      break;
    }

    node.status = 'expanded';
    highLevelNodesExpanded += 1;
    upsertTreeNode(tree, node);

    const firstConflict = node.conflicts[0];

    if (!firstConflict) {
      node.status = 'solution';
      upsertTreeNode(tree, node);
      const metadata: CBSMetadata = {
        highLevelNodesExpanded,
        lowLevelExpansions,
        finalConstraintCount: node.constraints.length,
        limitReached: false,
        message: 'CBS found a conflict-free solution.',
        tree,
      };

      return createResult(input, node.paths, metadata);
    }

    for (const agentId of firstConflict.agentIds.slice(0, 2)) {
      const constraint = buildConstraintForConflict(firstConflict, agentId, node.paths);

      if (hasDuplicateConstraint(node.constraints, constraint)) {
        continue;
      }

      const nextConstraints = [...node.constraints, constraint];
      const nextPaths = node.paths.map((path) => ({ ...path, path: [...path.path] }));
      const agent = input.agents.find((candidate) => candidate.id === agentId);

      if (!agent) {
        continue;
      }

      const replanned = planAgent(input, agent, nextConstraints, options);
      lowLevelExpansions += replanned.expandedNodes;

      const pathIndex = nextPaths.findIndex((path) => path.agentId === agentId);
      nextPaths[pathIndex] = createPlannedAgent(
        agent,
        replanned.path,
        replanned.found,
        replanned.expandedNodes,
      );

      const child: CBSInternalNode = {
        id: nextNodeId,
        parentId: node.id,
        constraints: nextConstraints,
        paths: nextPaths,
        cost: calculateCost(nextPaths),
        makespan: calculateMakespan(nextPaths),
        conflicts: replanned.found ? detectConflicts(nextPaths) : [],
        depth: node.depth + 1,
        status: replanned.found ? 'open' : 'failed',
      };
      nextNodeId += 1;
      upsertTreeNode(tree, child);

      if (replanned.limitReached) {
        limitReached = true;
      }

      if (replanned.found) {
        openList.push(child);
      }
    }
  }

  const best = [...openList].sort((a, b) => a.cost - b.cost)[0] ?? root;
  const metadata: CBSMetadata = {
    highLevelNodesExpanded,
    lowLevelExpansions,
    finalConstraintCount: best.constraints.length,
    limitReached,
    message: limitReached
      ? 'CBS reached the search limit before finding a conflict-free solution.'
      : 'CBS exhausted the search without finding a conflict-free solution.',
    tree,
  };

  return createResult(input, best.paths, metadata);
}
