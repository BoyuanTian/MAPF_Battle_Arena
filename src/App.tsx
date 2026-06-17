import { useEffect, useMemo, useRef, useState } from 'react';
import { runCBS } from './algorithms/cbs';
import { detectConflicts, getConflictSummary } from './algorithms/conflicts';
import { createAgentDiagnostics } from './algorithms/diagnostics';
import { runIndependentAStar } from './algorithms/independentAStar';
import { runPrioritizedSearch } from './algorithms/prioritizedSearch';
import type {
  Agent,
  Cell,
  PathConflict,
  PlanningMode,
  PrioritizedSearchResult,
  ScenarioDefinition,
} from './algorithms/types';
import { AgentPanel } from './components/AgentPanel';
import { CBSTreePanel } from './components/CBSTreePanel';
import { ConflictLog } from './components/ConflictLog';
import { ControlPanel, type EditorMode } from './components/ControlPanel';
import { DiagnosticsPanel } from './components/DiagnosticsPanel';
import { Grid } from './components/Grid';
import { MetricsPanel } from './components/MetricsPanel';
import {
  PlannerComparisonPanel,
  type PlannerComparisonRow,
} from './components/PlannerComparisonPanel';
import { ScenarioPanel } from './components/ScenarioPanel';
import { TimelinePanel } from './components/TimelinePanel';
import { SCENARIO_PRESETS } from './scenarios/presets';
import { moveAgentById } from './utils/agentOrder';
import { DEFAULT_GRID_SIZE, cellKey, sameCell } from './utils/grid';
import { parseScenarioJson, serializeScenario } from './utils/scenarioIO';

const AGENT_COLORS = [
  '#2563eb',
  '#dc2626',
  '#16a34a',
  '#9333ea',
  '#ea580c',
  '#0891b2',
];
const ANIMATION_STEP_MS = 260;

function createAgent(index: number, start: Cell | null, goal: Cell | null): Agent {
  return {
    id: `agent-${index + 1}`,
    name: `Agent ${index + 1}`,
    color: AGENT_COLORS[index % AGENT_COLORS.length],
    start,
    goal,
  };
}

function createInitialAgents(): Agent[] {
  return [
    createAgent(0, { row: 3, col: 3 }, { row: 16, col: 16 }),
    createAgent(1, { row: 16, col: 3 }, { row: 3, col: 16 }),
  ];
}

function createInitialResult(): PrioritizedSearchResult {
  return {
    found: false,
    agents: [],
    totalPathCost: 0,
    makespan: 0,
    solvedAgents: 0,
    failedAgents: 0,
    expandedNodes: 0,
  };
}

function App() {
  const [mode, setMode] = useState<EditorMode>('obstacle');
  const [planningMode, setPlanningMode] = useState<PlanningMode>('prioritized');
  const [obstacles, setObstacles] = useState<Set<string>>(() => new Set());
  const [agents, setAgents] = useState<Agent[]>(() => createInitialAgents());
  const [selectedAgentId, setSelectedAgentId] = useState('agent-1');
  const [result, setResult] = useState<PrioritizedSearchResult>(() =>
    createInitialResult(),
  );
  const [hasRun, setHasRun] = useState(false);
  const [timestep, setTimestep] = useState(0);
  const [selectedConflictId, setSelectedConflictId] = useState<string | null>(null);
  const [currentScenarioName, setCurrentScenarioName] = useState('Custom Scenario');
  const [importError, setImportError] = useState<string | null>(null);
  const [comparisonRows, setComparisonRows] = useState<PlannerComparisonRow[]>([]);
  const [isComparing, setIsComparing] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedAgent = agents.find((agent) => agent.id === selectedAgentId) ?? agents[0];
  const conflicts = useMemo(
    () => (hasRun ? detectConflicts(result.agents) : []),
    [hasRun, result.agents],
  );
  const conflictSummary = useMemo(() => getConflictSummary(conflicts), [conflicts]);
  const currentConflicts = useMemo(
    () => conflicts.filter((conflict) => conflict.timestep === timestep),
    [conflicts, timestep],
  );
  const selectedConflict =
    conflicts.find((conflict) => conflict.id === selectedConflictId) ??
    currentConflicts[0] ??
    null;
  const plannedPathCells = useMemo(() => {
    const keys = result.agents.flatMap((agent) => agent.path.map(cellKey));
    return new Set(keys);
  }, [result.agents]);
  const diagnostics = useMemo(
    () => createAgentDiagnostics(agents, hasRun ? result.agents : [], conflicts),
    [agents, conflicts, hasRun, result.agents],
  );

  function stopAnimation() {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
    }

    setIsAnimating(false);
  }

  function clearRunState() {
    stopAnimation();
    setResult(createInitialResult());
    setHasRun(false);
    setTimestep(0);
    setSelectedConflictId(null);
    setComparisonRows([]);
  }

  useEffect(() => {
    if (!isAnimating || result.makespan === 0) {
      return undefined;
    }

    intervalRef.current = window.setInterval(() => {
      setTimestep((currentStep) => {
        if (currentStep >= result.makespan) {
          window.clearInterval(intervalRef.current ?? undefined);
          setIsAnimating(false);
          return currentStep;
        }

        return currentStep + 1;
      });
    }, ANIMATION_STEP_MS);

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, [isAnimating, result.makespan]);

  useEffect(() => {
    if (currentConflicts.length > 0) {
      setSelectedConflictId(currentConflicts[0].id);
    }
  }, [currentConflicts]);

  function updateSelectedAgent(updater: (agent: Agent) => Agent) {
    setAgents((currentAgents) =>
      currentAgents.map((agent) =>
        agent.id === selectedAgentId ? updater(agent) : agent,
      ),
    );
  }

  function isAnyAgentCell(cell: Cell): boolean {
    return agents.some((agent) => sameCell(agent.start, cell) || sameCell(agent.goal, cell));
  }

  function handleCellClick(cell: Cell) {
    const key = cellKey(cell);

    clearRunState();
    setCurrentScenarioName('Custom Scenario');

    if (mode === 'obstacle') {
      if (isAnyAgentCell(cell)) {
        return;
      }

      setObstacles((current) => {
        const next = new Set(current);
        next.has(key) ? next.delete(key) : next.add(key);
        return next;
      });
      return;
    }

    if (mode === 'start') {
      setObstacles((current) => {
        const next = new Set(current);
        next.delete(key);
        return next;
      });
      updateSelectedAgent((agent) => ({ ...agent, start: cell }));
      return;
    }

    if (mode === 'goal') {
      setObstacles((current) => {
        const next = new Set(current);
        next.delete(key);
        return next;
      });
      updateSelectedAgent((agent) => ({ ...agent, goal: cell }));
      return;
    }

    setObstacles((current) => {
      const next = new Set(current);
      next.delete(key);
      return next;
    });
    setAgents((currentAgents) =>
      currentAgents.map((agent) => ({
        ...agent,
        start: sameCell(agent.start, cell) ? null : agent.start,
        goal: sameCell(agent.goal, cell) ? null : agent.goal,
      })),
    );
  }

  function handleAddAgent() {
    clearRunState();
    setCurrentScenarioName('Custom Scenario');
    setAgents((currentAgents) => {
      const nextAgent = createAgent(currentAgents.length, null, null);
      setSelectedAgentId(nextAgent.id);
      return [...currentAgents, nextAgent];
    });
    setMode('start');
  }

  function handleDeleteAgent(agentId: string) {
    if (agents.length <= 1) {
      return;
    }

    clearRunState();
    setCurrentScenarioName('Custom Scenario');
    setAgents((currentAgents) => {
      const nextAgents = currentAgents.filter((agent) => agent.id !== agentId);
      setSelectedAgentId(nextAgents[0]?.id ?? 'agent-1');
      return nextAgents;
    });
  }

  function runPlanner(modeToRun: PlanningMode): PrioritizedSearchResult {
    const plannerInput = {
      ...DEFAULT_GRID_SIZE,
      agents,
      obstacles,
    };

    if (modeToRun === 'independent') {
      return runIndependentAStar(plannerInput);
    }

    if (modeToRun === 'cbs') {
      return runCBS(plannerInput);
    }

    return runPrioritizedSearch(plannerInput);
  }

  function handleRun() {
    stopAnimation();
    const nextResult = runPlanner(planningMode);
    const nextConflicts = detectConflicts(nextResult.agents);

    setResult(nextResult);
    setHasRun(true);
    setTimestep(0);
    setSelectedConflictId(nextConflicts[0]?.id ?? null);
    setIsAnimating(nextResult.makespan > 0);
  }

  function handleComparePlanners() {
    setIsComparing(true);
    stopAnimation();

    const modes: PlanningMode[] = ['independent', 'prioritized', 'cbs'];
    const rows = modes.map((modeToRun): PlannerComparisonRow => {
      const plannerResult = runPlanner(modeToRun);
      const plannerConflicts = detectConflicts(plannerResult.agents);
      const solved = plannerResult.found && plannerConflicts.length === 0;
      const effort =
        modeToRun === 'cbs'
          ? plannerResult.cbs?.highLevelNodesExpanded ?? 0
          : plannerResult.expandedNodes;

      return {
        mode: modeToRun,
        name:
          modeToRun === 'independent'
            ? 'Independent A*'
            : modeToRun === 'prioritized'
              ? 'Prioritized Search'
              : 'CBS',
        solved,
        cost: plannerResult.totalPathCost,
        makespan: plannerResult.makespan,
        conflicts: plannerConflicts.length,
        effort,
        note: plannerResult.cbs?.message ?? '',
      };
    });

    setComparisonRows(rows);
    setIsComparing(false);
  }

  function handlePlanningModeChange(nextPlanningMode: PlanningMode) {
    setPlanningMode(nextPlanningMode);
    clearRunState();
  }

  function handleMoveAgent(agentId: string, direction: -1 | 1) {
    clearRunState();
    setCurrentScenarioName('Custom Scenario');
    setAgents((currentAgents) => moveAgentById(currentAgents, agentId, direction));
  }

  function loadScenario(scenario: ScenarioDefinition) {
    if (
      scenario.rows !== DEFAULT_GRID_SIZE.rows ||
      scenario.cols !== DEFAULT_GRID_SIZE.cols
    ) {
      setImportError('Only 20x20 scenarios are supported in this stage.');
      return;
    }

    clearRunState();
    setImportError(null);
    setCurrentScenarioName(scenario.name);
    setObstacles(new Set(scenario.obstacles.map(cellKey)));
    setAgents(scenario.agents);
    setSelectedAgentId(scenario.agents[0]?.id ?? 'agent-1');
    setMode('obstacle');
  }

  function handleExportScenario() {
    const scenario = serializeScenario({
      name: currentScenarioName,
      grid: DEFAULT_GRID_SIZE,
      obstacles,
      agents,
    });
    const blob = new Blob([JSON.stringify(scenario, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `${scenario.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  async function handleImportScenario(file: File | null) {
    if (!file) {
      return;
    }

    const result = parseScenarioJson(await file.text());

    if (!result.ok) {
      setImportError(result.error);
      return;
    }

    loadScenario(result.scenario);
  }

  function handleResetAnimation() {
    stopAnimation();
    setTimestep(0);
  }

  function handlePlayPause() {
    if (isAnimating) {
      stopAnimation();
      return;
    }

    if (result.makespan > 0) {
      setTimestep((currentStep) => (currentStep >= result.makespan ? 0 : currentStep));
      setIsAnimating(true);
    }
  }

  function handleTimestepChange(nextTimestep: number) {
    stopAnimation();
    setTimestep(nextTimestep);
  }

  function handleSelectConflict(conflict: PathConflict) {
    stopAnimation();
    setSelectedConflictId(conflict.id);
    setTimestep(conflict.timestep);
  }

  function jumpToConflict(direction: -1 | 1) {
    if (conflicts.length === 0) {
      return;
    }

    stopAnimation();

    const selectedIndex = selectedConflict
      ? conflicts.findIndex((conflict) => conflict.id === selectedConflict.id)
      : -1;
    const currentIndex =
      selectedIndex >= 0
        ? selectedIndex
        : conflicts.findIndex((conflict) => conflict.timestep >= timestep);
    const fallbackIndex = direction > 0 ? 0 : conflicts.length - 1;
    const nextIndex =
      currentIndex < 0
        ? fallbackIndex
        : (currentIndex + direction + conflicts.length) % conflicts.length;
    const nextConflict = conflicts[nextIndex];

    setSelectedConflictId(nextConflict.id);
    setTimestep(nextConflict.timestep);
  }

  function handleClearObstacles() {
    setObstacles(new Set());
    setCurrentScenarioName('Custom Scenario');
    clearRunState();
  }

  function handleClearAll() {
    setObstacles(new Set());
    setAgents(createInitialAgents());
    setSelectedAgentId('agent-1');
    setCurrentScenarioName('Custom Scenario');
    setImportError(null);
    clearRunState();
  }

  const canRun = agents.every((agent) => agent.start && agent.goal);
  const solutionState = !hasRun
    ? 'Ready'
    : result.failedAgents > 0
      ? 'Unsolved agents'
      : conflictSummary.conflictFree
        ? 'Conflict-free solution'
        : 'Solution with conflicts';
  const solutionStateClass = !hasRun
    ? 'is-ready'
    : result.failedAgents > 0
      ? 'is-unsolved'
      : conflictSummary.conflictFree
        ? 'is-clean'
        : 'has-conflicts';

  return (
    <main className="app-shell">
      <section className="intro">
        <div>
          <p className="eyebrow">MAPF Battle Arena</p>
          <h1>Visual playground for multi-agent path finding</h1>
          <p className="intro-copy">
            Draw maps, load demos, compare Independent A*, Prioritized Search,
            and CBS, then watch conflicts and constraints unfold step by step.
          </p>
          <div className="intro-highlights" aria-label="Project highlights">
            <span>20x20 editor</span>
            <span>3 planners</span>
            <span>CBS tree</span>
            <span>Import/export</span>
          </div>
        </div>
      </section>

      <section className="workspace">
        <input
          accept="application/json"
          className="visually-hidden"
          onChange={(event) => {
            void handleImportScenario(event.target.files?.[0] ?? null);
            event.target.value = '';
          }}
          ref={fileInputRef}
          type="file"
        />
        <div className="board-panel">
          <Grid
            agents={agents}
            cols={DEFAULT_GRID_SIZE.cols}
            obstacles={obstacles}
            onCellClick={handleCellClick}
            path={plannedPathCells}
            currentConflicts={currentConflicts}
            plannedAgents={hasRun ? result.agents : []}
            rows={DEFAULT_GRID_SIZE.rows}
            selectedAgentId={selectedAgent?.id ?? selectedAgentId}
            selectedConflict={selectedConflict}
            timestep={timestep}
            visited={new Set()}
          />
          <div className="legend" aria-label="Cell legend">
            <span><i className="legend-start" />Start</span>
            <span><i className="legend-goal" />Goal</span>
            <span><i className="legend-obstacle" />Obstacle</span>
            <span><i className="legend-path" />Planned path</span>
            <span><i className="legend-conflict" />Conflict</span>
            <span><i className="legend-robot" />Agent position</span>
          </div>
          <div className={`solution-banner ${solutionStateClass}`}>
            <strong>{solutionState}</strong>
            <span>
              {hasRun
                ? `${planningMode === 'independent' ? 'Independent A*' : planningMode === 'cbs' ? 'CBS' : 'Prioritized Search'} at step ${timestep}`
                : 'Choose a planner and run the scenario.'}
            </span>
          </div>
        </div>

        <aside className="sidebar">
          <ScenarioPanel
            currentScenarioName={currentScenarioName}
            importError={importError}
            onExport={handleExportScenario}
            onImportClick={handleImportClick}
            onLoadPreset={loadScenario}
            presets={SCENARIO_PRESETS}
          />
          <AgentPanel
            agents={agents}
            onAddAgent={handleAddAgent}
            onDeleteAgent={handleDeleteAgent}
            onMoveAgentDown={(agentId) => handleMoveAgent(agentId, 1)}
            onMoveAgentUp={(agentId) => handleMoveAgent(agentId, -1)}
            onSelectAgent={setSelectedAgentId}
            selectedAgentId={selectedAgent?.id ?? selectedAgentId}
          />
          <ControlPanel
            canRun={canRun}
            isAnimating={isAnimating}
            mode={mode}
            onClearAll={handleClearAll}
            onClearObstacles={handleClearObstacles}
            onModeChange={setMode}
            onPlanningModeChange={handlePlanningModeChange}
            onResetAnimation={handleResetAnimation}
            onRun={handleRun}
            planningMode={planningMode}
          />
          <TimelinePanel
            hasConflicts={conflicts.length > 0}
            isAnimating={isAnimating}
            makespan={hasRun ? result.makespan : 0}
            onNextConflict={() => jumpToConflict(1)}
            onPlayPause={handlePlayPause}
            onPreviousConflict={() => jumpToConflict(-1)}
            onReset={handleResetAnimation}
            onTimestepChange={handleTimestepChange}
            timestep={timestep}
          />
          <PlannerComparisonPanel
            isRunning={isComparing}
            onCompare={handleComparePlanners}
            rows={comparisonRows}
          />
          <ConflictLog
            conflicts={conflicts}
            onSelectConflict={handleSelectConflict}
            plannedAgents={result.agents}
            selectedConflictId={selectedConflict?.id ?? null}
          />
          <CBSTreePanel nodes={result.cbs?.tree ?? []} />
          <DiagnosticsPanel diagnostics={diagnostics} />
          <MetricsPanel
            cbsConstraintCount={result.cbs?.finalConstraintCount}
            cbsHighLevelNodes={result.cbs?.highLevelNodesExpanded}
            cbsLimitReached={result.cbs?.limitReached}
            cbsLowLevelExpansions={result.cbs?.lowLevelExpansions}
            cbsMessage={result.cbs?.message}
            conflictFree={conflictSummary.conflictFree}
            edgeConflicts={conflictSummary.edgeConflicts}
            expandedNodes={hasRun ? result.expandedNodes : 0}
            failedAgents={hasRun ? result.failedAgents : 0}
            firstConflictTimestep={conflictSummary.firstConflictTimestep}
            found={hasRun ? result.found : null}
            makespan={hasRun ? result.makespan : 0}
            solvedAgents={hasRun ? result.solvedAgents : 0}
            totalPathCost={hasRun ? result.totalPathCost : 0}
            totalConflicts={conflictSummary.totalConflicts}
            vertexConflicts={conflictSummary.vertexConflicts}
          />
        </aside>
      </section>
    </main>
  );
}

export default App;
