export type Cell = {
  row: number;
  col: number;
};

export type GridSize = {
  rows: number;
  cols: number;
};

export type AStarInput = GridSize & {
  start: Cell;
  goal: Cell;
  obstacles: Set<string>;
};

export type AStarResult = {
  found: boolean;
  path: Cell[];
  visited: Cell[];
  expandedNodes: number;
};

export type Agent = {
  id: string;
  name: string;
  color: string;
  start: Cell | null;
  goal: Cell | null;
};

export type PlannedAgent = {
  agentId: string;
  name: string;
  color: string;
  found: boolean;
  path: Cell[];
  expandedNodes: number;
};

export type PlanningMode = 'independent' | 'prioritized' | 'cbs';

export type PrioritizedSearchInput = GridSize & {
  agents: Agent[];
  obstacles: Set<string>;
  maxTime?: number;
};

export type PrioritizedSearchResult = {
  found: boolean;
  agents: PlannedAgent[];
  totalPathCost: number;
  makespan: number;
  solvedAgents: number;
  failedAgents: number;
  expandedNodes: number;
  cbs?: CBSMetadata;
};

export type ConflictType = 'vertex' | 'edge';

export type PathConflict = {
  id: string;
  type: ConflictType;
  timestep: number;
  agentIds: string[];
  cells: Cell[];
  description: string;
};

export type ScenarioDefinition = GridSize & {
  name: string;
  description: string;
  obstacles: Cell[];
  agents: Agent[];
};

export type AgentDiagnostic = {
  agentId: string;
  name: string;
  color: string;
  priority: number;
  solved: boolean;
  pathLength: number;
  waitCount: number;
  start: Cell | null;
  goal: Cell | null;
  finalTimestep: number | null;
  conflictCount: number;
  status: string;
};

export type VertexConstraint = {
  type: 'vertex';
  agentId: string;
  timestep: number;
  cell: Cell;
};

export type EdgeConstraint = {
  type: 'edge';
  agentId: string;
  timestep: number;
  from: Cell;
  to: Cell;
};

export type CBSConstraint = VertexConstraint | EdgeConstraint;

export type CBSNodeStatus = 'open' | 'expanded' | 'solution' | 'failed';

export type CBSNode = {
  id: number;
  parentId: number | null;
  constraints: CBSConstraint[];
  paths: PlannedAgent[];
  cost: number;
  makespan: number;
  conflicts: PathConflict[];
  depth: number;
  status: CBSNodeStatus;
};

export type CBSMetadata = {
  highLevelNodesExpanded: number;
  lowLevelExpansions: number;
  finalConstraintCount: number;
  limitReached: boolean;
  message: string;
  tree: CBSNode[];
};
