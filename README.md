# MAPF Battle Arena

**A browser-based visual playground for Multi-Agent Path Finding algorithms.**

MAPF Battle Arena lets you draw grid maps, place multiple agents, compare Independent A*, Prioritized Search, and Conflict-Based Search, and watch conflicts and constraints unfold step by step.

![Conflict visualization demo placeholder](docs/assets/demo-conflict.gif)
![Prioritized Search demo placeholder](docs/assets/demo-prioritized.gif)
![CBS demo placeholder](docs/assets/demo-cbs.gif)
![Scenario preset demo placeholder](docs/assets/demo-scenarios.gif)

The GIFs above are placeholders for the public release recording pass. See [docs/DEMO_GUIDE.md](docs/DEMO_GUIDE.md).

## Highlights

- Interactive 20x20 grid editor
- Multi-agent path animation with timeline scrubbing
- Independent A*
- Prioritized Search
- Conflict-Based Search
- Vertex and edge conflict visualization
- CBS constraint-tree panel
- Planner comparison panel
- Scenario presets
- Scenario import/export
- Per-agent diagnostics
- Vitest coverage for algorithms, scenarios, import validation, and diagnostics

## Quick Start

```bash
npm install
npm run dev
npm test
npm run build
```

For a production preview:

```bash
npm run preview
```

## Demo Scenarios

- **Empty Swap**: two agents swap adjacent cells and trigger an edge conflict.
- **Vertex Conflict Demo**: two agents reach the same central cell at the same timestep.
- **Narrow Corridor**: agents squeeze through a one-cell bottleneck.
- **Warehouse Grid**: shelf-like aisles with several crossing agents.
- **Prioritized Success**: Independent A* conflicts, while coordinated planners can resolve them.
- **Impossible or Hard Case**: demonstrates limitations and safety limits.

You can also import example JSON files from [examples/](examples/).

## Algorithms

**Independent A*** plans each agent separately. It is fast and often produces short individual paths, but it ignores other agents and can create vertex or edge conflicts.

**Prioritized Search** plans agents in priority order. Higher-priority agents reserve space-time cells and edges; lower-priority agents avoid those reservations. It is practical and quick, but the result depends on agent order.

**Conflict-Based Search (CBS)** plans paths, detects the first conflict, and branches by adding constraints to the involved agents. A vertex constraint forbids an agent from occupying a cell at a timestep. An edge constraint forbids an agent from moving between two cells at a timestep. This implementation is educational and safety-limited for browser demos.

## Using the App

1. Load a preset or create a map manually.
2. Select an agent and edit its start or goal.
3. Reorder agents to change Prioritized Search priority.
4. Choose Independent A*, Prioritized Search, or CBS.
5. Run the planner or use Compare to evaluate all planners.
6. Scrub the timeline, inspect the Conflict Log, CBS tree, metrics, and diagnostics.
7. Export scenarios as JSON or import examples from `examples/`.

## Import and Export

`Export Scenario` downloads a JSON file with:

- `schemaVersion`
- scenario name and description
- grid size
- obstacle cells
- agent starts and goals

`Import Scenario` validates the file before loading it. The current UI supports 20x20 scenarios.

## GitHub Pages

This repository includes a GitHub Actions workflow at [.github/workflows/deploy.yml](.github/workflows/deploy.yml).

To enable deployment:

1. Push the project to GitHub.
2. Replace the placeholder repository URL in `package.json`.
3. In repository settings, open **Pages**.
4. Set **Source** to **GitHub Actions**.
5. Push to `main` or run the workflow manually.

The workflow builds Vite with:

```bash
VITE_BASE_PATH=/${{ github.event.repository.name }}/
```

For a custom domain or non-repository base path, set `VITE_BASE_PATH` in the workflow before `npm run build`.

## Project Structure

```text
src/
  algorithms/
    astar.ts
    cbs.ts
    conflicts.ts
    constrainedAStar.ts
    diagnostics.ts
    independentAStar.ts
    prioritizedSearch.ts
    reservationTable.ts
    types.ts
  components/
    AgentPanel.tsx
    CBSTreePanel.tsx
    ConflictLog.tsx
    ControlPanel.tsx
    DiagnosticsPanel.tsx
    Grid.tsx
    MetricsPanel.tsx
    PlannerComparisonPanel.tsx
    ScenarioPanel.tsx
    TimelinePanel.tsx
  scenarios/
    presets.ts
  utils/
    agentOrder.ts
    grid.ts
    scenarioIO.ts
examples/
docs/
tests/
```

## Roadmap

- GitHub Pages release
- Recorded demo GIFs
- Scenario gallery polish
- Better mobile ergonomics
- Optional performance improvements for hard CBS cases
- More MAPF algorithms after the public release

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, testing, coding style, and scenario preset guidance.

## License

MIT. See [LICENSE](LICENSE).
