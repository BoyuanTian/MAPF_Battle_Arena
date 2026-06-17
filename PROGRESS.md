# MAPF Battle Arena Progress

## Stage 1 - Single-Agent Pathfinding Playground

Date: 2026-06-16

Completed:

- Created a React + TypeScript + Vite project structure.
- Built a 20x20 interactive grid editor.
- Added editor modes for obstacles, start placement, goal placement, and erasing.
- Implemented A* pathfinding in a separate TypeScript algorithm module.
- Added robot animation along the computed A* path.
- Added controls for running A*, resetting animation, clearing obstacles, and clearing the full board.
- Displayed path length, expanded node count, and path status metrics.
- Added polished responsive styling with distinct cell states.
- Added Vitest coverage for core A* behavior.
- Added a professional README with setup, usage, features, roadmap, and structure notes.

Future stages:

- Add support for multiple agents with independent starts and goals.
- Introduce MAPF-specific algorithms such as prioritized planning and CBS.
- Visualize conflicts, waits, reservations, and per-agent timelines.
- Add scenario import/export and curated demo maps.
- Prepare GitHub Pages deployment.

Known issues:

- Stage 1 only supports one robot and one goal.
- Animation is path-only; visited-node expansion is displayed immediately after a run.
- Grid size is fixed at 20x20.

## Stage 2 - Multiple Agents and Prioritized Search

Date: 2026-06-16

Completed:

- Added a multi-agent editor with agent creation, selection, start/goal editing, and deletion.
- Added distinct visual identities for agents using stable colors.
- Upgraded the grid to render multiple starts, goals, planned paths, and simultaneous agent positions.
- Implemented Prioritized Search in a separate TypeScript module.
- Implemented a time-expanded reservation table in a separate TypeScript module.
- Added vertex reservation checks so lower-priority agents avoid occupied cells at the same timestep.
- Added edge conflict checks so lower-priority agents avoid swapping positions with higher-priority agents.
- Added synchronized multi-agent animation by timestep.
- Added a timeline slider with play, pause, reset, and direct timestep inspection.
- Added Stage 2 metrics for total path cost, makespan, solved agents, failed agents, expanded nodes, and status.
- Added Vitest coverage for reservation-table behavior, vertex reservations, edge conflicts, and prioritized planning on small maps.
- Updated the README with Stage 2 features, usage, tests, and project structure.

Future stages:

- Add conflict visualization that explains where and why a lower-priority agent waits or detours.
- Add richer scenario management, including named examples and import/export.
- Add planner diagnostics such as per-agent cost, wait count, and reservation timeline details.
- Add additional MAPF algorithms for comparison, such as CBS.
- Prepare GitHub Pages deployment and README demo media.

Known issues:

- Agent priority is currently list order and cannot be reordered directly.
- Failed agents are reported in metrics but do not yet show a detailed failure reason in the UI.
- Prioritized Search is complete for the Stage 2 requirements but is intentionally a baseline MAPF planner, not a complete solver.
- Grid size is still fixed at 20x20.

## Stage 3 - Conflict Detection and Visualization

Date: 2026-06-16

Completed:

- Added a planning mode selector with Independent A* and Prioritized Search.
- Added Independent A* planning in a separate TypeScript algorithm module so agents can intentionally plan conflicting paths.
- Added conflict detection in a separate TypeScript algorithm module.
- Detected vertex conflicts where multiple agents occupy the same cell at the same timestep.
- Detected edge conflicts where two agents swap cells between consecutive timesteps.
- Added clean TypeScript conflict records with id, type, timestep, involved agents, involved cells, and description.
- Added grid conflict highlighting with pulse emphasis at active conflict timesteps.
- Added selected conflict highlighting for both vertex and edge conflicts.
- Added a Conflict Log panel with conflict type, timestep, involved agents, selection state, and click-to-jump behavior.
- Added timeline previous-conflict and next-conflict controls.
- Added conflict metrics for vertex conflicts, edge conflicts, total conflicts, first conflict timestep, and conflict-free status.
- Added visual status distinction for ready, conflict-free, conflict-containing, and unsolved solutions.
- Added Vitest coverage for no-conflict, vertex conflict, edge conflict, multiple conflicts, different path lengths, and agents waiting at goals.
- Updated the README with Stage 3 features, conflict definitions, planning-mode explanation, and a GIF placeholder.

Files added or changed:

- Added `src/algorithms/conflicts.ts`.
- Added `src/algorithms/independentAStar.ts`.
- Added `src/components/ConflictLog.tsx`.
- Added `tests/conflicts.test.ts`.
- Updated `src/algorithms/types.ts`.
- Updated `src/App.tsx`.
- Updated `src/components/ControlPanel.tsx`.
- Updated `src/components/Grid.tsx`.
- Updated `src/components/MetricsPanel.tsx`.
- Updated `src/components/TimelinePanel.tsx`.
- Updated `src/styles.css`.
- Updated `README.md`.
- Appended this Stage 3 entry to `PROGRESS.md`.

Known issues:

- The GIF placeholder references future demo media that has not been generated yet.
- Conflict log entries show compact agent names but do not yet display full conflict descriptions inline.
- Priority order is still list order and cannot be reordered directly.
- Independent A* is intentionally conflict-prone and is meant for visualization, not coordination.
- Grid size remains fixed at 20x20.

What remains for Stage 4:

- Add priority reordering and clearer per-agent planning diagnostics.
- Add scenario presets that demonstrate vertex conflicts, edge conflicts, bottlenecks, and successful prioritized plans.
- Add import/export for maps and agent sets.
- Add richer conflict explanations, including path segments and wait/detour annotations.
- Prepare for additional MAPF algorithm comparison, such as CBS.

## Stage 4 - Scenario Presets, Import/Export, Priority Reordering, and Diagnostics

Date: 2026-06-16

Completed:

- Added a scenario preset system in a separate module.
- Added built-in presets: Empty Swap, Narrow Corridor, Vertex Conflict Demo, Warehouse Grid, Prioritized Success, and Impossible or Hard Case.
- Added a Scenario Panel with preset descriptions, one-click loading, and a clear warning that presets replace the current grid and agents.
- Added scenario export to browser-downloaded JSON with schema version, scenario name, grid size, obstacles, and agents.
- Added scenario import from JSON with basic structure validation and user-facing error messages.
- Added agent priority reordering with Move up and Move down controls.
- Preserved list order as the priority source for Prioritized Search.
- Added per-agent diagnostics for priority, solved/failed status, path length, wait count, start, goal, final timestep, and conflict count.
- Improved Conflict Log entries to show richer human-readable descriptions for selected conflicts.
- Added wait action counting for path diagnostics.
- Added Vitest coverage for scenario preset validity, scenario serialization, scenario import validation, priority reordering, diagnostics, and wait counts.
- Updated the README with Stage 4 features, preset descriptions, import/export instructions, priority explanation, structure notes, and GIF placeholders.

Files added or changed:

- Added `src/scenarios/presets.ts`.
- Added `src/utils/scenarioIO.ts`.
- Added `src/utils/agentOrder.ts`.
- Added `src/algorithms/diagnostics.ts`.
- Added `src/components/ScenarioPanel.tsx`.
- Added `src/components/DiagnosticsPanel.tsx`.
- Added `tests/scenarios.test.ts`.
- Added `tests/scenarioIO.test.ts`.
- Added `tests/agentOrder.test.ts`.
- Added `tests/diagnostics.test.ts`.
- Updated `src/algorithms/types.ts`.
- Updated `src/App.tsx`.
- Updated `src/components/AgentPanel.tsx`.
- Updated `src/components/ConflictLog.tsx`.
- Updated `src/styles.css`.
- Updated `README.md`.
- Appended this Stage 4 entry to `PROGRESS.md`.

Known issues:

- The app still supports only the fixed 20x20 grid in the UI, so imported scenarios with other grid sizes are rejected.
- Preset loading immediately replaces the current scenario; there is no undo history yet.
- Scenario import validates basic structure but does not yet perform deep semantic checks for overlapping starts, goals, or obstacles beyond grid bounds.
- Conflict explanations are clearer but still compact; they do not yet render path segment diagrams.
- GIF placeholders are documented but media files have not been created.

What remains for Stage 5:

- Implement basic Conflict-Based Search so users can compare Independent A*, Prioritized Search, and CBS.
- Add planner comparison summaries for cost, makespan, conflicts, and runtime-style diagnostics.
- Improve semantic validation for imported scenarios.
- Add shareable scenario examples and README demo media.
- Consider more advanced conflict explanation visuals once CBS is available.

## Stage 5 - Conflict-Based Search and Planner Comparison

Date: 2026-06-16

Completed:

- Added a basic educational Conflict-Based Search solver in a separate algorithm module.
- Added constrained low-level A* in a separate algorithm module.
- Added CBS constraint types for vertex and edge constraints.
- Added CBS node metadata for id, parent id, constraints, paths, cost, makespan, conflicts, depth, and status.
- CBS supports vertex constraints, edge constraints, wait actions, high-level branching, sorted open-list expansion by sum of costs, and conflict-free solution detection.
- Added CBS safety limits for high-level nodes, low-level expansions, planning time, and timestep horizon.
- Added CBS to the planning mode selector alongside Independent A* and Prioritized Search.
- Reused existing timeline animation, conflict detection, conflict visualization, Conflict Log, and diagnostics for CBS paths.
- Added CBS metrics for high-level nodes expanded, low-level expansions, final constraint count, final conflict count, and limit reached status.
- Added a compact CBS constraint-tree panel.
- Added a planner comparison panel with a Compare button for Independent A*, Prioritized Search, and CBS.
- Improved scenario import validation for malformed cells, out-of-grid starts/goals/obstacles, starts or goals on obstacles, duplicate starts, duplicate goals, duplicate ids, and missing ids.
- Added tests for constrained A* vertex and edge constraints, expansion limits, CBS vertex conflict solving, CBS edge conflict solving, CBS limit status, CBS cost/makespan, and scenario semantic validation.
- Updated the README with Stage 5 features, CBS explanation, constraints explanation, planner comparison notes, GIF placeholders, project structure, test instructions, and recommended CBS demos.

Files added or changed:

- Added `src/algorithms/constrainedAStar.ts`.
- Added `src/algorithms/cbs.ts`.
- Added `src/components/CBSTreePanel.tsx`.
- Added `src/components/PlannerComparisonPanel.tsx`.
- Added `tests/constrainedAStar.test.ts`.
- Added `tests/cbs.test.ts`.
- Updated `src/algorithms/types.ts`.
- Updated `src/App.tsx`.
- Updated `src/components/ControlPanel.tsx`.
- Updated `src/components/MetricsPanel.tsx`.
- Updated `src/utils/scenarioIO.ts`.
- Updated `src/styles.css`.
- Updated `tests/scenarioIO.test.ts`.
- Updated `README.md`.
- Appended this Stage 5 entry to `PROGRESS.md`.

Known issues:

- CBS is intentionally educational and not optimized for very large or highly constrained instances.
- CBS currently uses a compact list for the constraint tree rather than a graphical tree layout.
- CBS safety limits can stop hard scenarios before a solution is found.
- Planner comparison runs synchronously, so very hard scenarios may still feel momentarily busy despite safety limits.
- Imported scenarios are validated more deeply, but the app still supports only the fixed 20x20 UI grid.

What remains for Stage 6:

- Prepare GitHub Pages deployment.
- Add demo GIFs and screenshots for presets, conflicts, prioritized planning, and CBS.
- Polish the README for public release.
- Add a license, contributing guide, issue templates, and release checklist.
- Consider lightweight performance indicators or async planner execution if public demos need smoother behavior on hard cases.

## Stage 6 - Public GitHub Release Polish

Date: 2026-06-16

Completed:

- Added a GitHub Actions workflow for GitHub Pages deployment.
- Made the Vite base path configurable through `VITE_BASE_PATH` for repository-name GitHub Pages deployments.
- Rewrote the README into a public-facing landing document with pitch, highlights, demos, algorithms, quick start, examples, deployment notes, roadmap, contributing, and license sections.
- Added a demo recording guide with recommended flows for conflict visualization, Prioritized Search, CBS, and scenario import/export.
- Added MIT License.
- Added contributing guide.
- Added bug report and feature request issue templates.
- Added pull request template.
- Added public release checklist.
- Added valid placeholder GIF assets for README demo slots.
- Added example scenario JSON files for Empty Swap, Vertex Conflict Demo, Narrow Corridor, Warehouse Grid, and Prioritized Success.
- Added tests that validate example scenario JSON files can be imported.
- Added public-facing package metadata including description, license, keywords, test alias, and repository placeholder.
- Added final UI polish for the app header, planner explanation, comparison empty state, CBS tree empty state, and small-screen layout.
- Verified `npm test`, `npm run build`, and `npm run preview`.

Files added or changed:

- Added `.github/workflows/deploy.yml`.
- Added `.github/ISSUE_TEMPLATE/bug_report.md`.
- Added `.github/ISSUE_TEMPLATE/feature_request.md`.
- Added `.github/pull_request_template.md`.
- Added `LICENSE`.
- Added `CONTRIBUTING.md`.
- Added `RELEASE_CHECKLIST.md`.
- Added `docs/DEMO_GUIDE.md`.
- Added `docs/assets/demo-conflict.gif`.
- Added `docs/assets/demo-prioritized.gif`.
- Added `docs/assets/demo-cbs.gif`.
- Added `docs/assets/demo-scenarios.gif`.
- Added `examples/empty-swap.json`.
- Added `examples/vertex-conflict-demo.json`.
- Added `examples/narrow-corridor.json`.
- Added `examples/warehouse-grid.json`.
- Added `examples/prioritized-success.json`.
- Added `tests/examples.test.ts`.
- Updated `README.md`.
- Updated `package.json`.
- Updated `package-lock.json`.
- Updated `vite.config.ts`.
- Updated `src/App.tsx`.
- Updated `src/components/ControlPanel.tsx`.
- Updated `src/components/PlannerComparisonPanel.tsx`.
- Updated `src/components/CBSTreePanel.tsx`.
- Updated `src/styles.css`.
- Appended this Stage 6 entry to `PROGRESS.md`.

Known issues:

- README demo GIFs are placeholders and still need to be replaced with actual recordings.
- `package.json` contains a placeholder repository URL that should be replaced after the GitHub repository exists.
- GitHub Pages deployment requires repository settings to use GitHub Actions as the Pages source.
- The app still uses a fixed 20x20 grid for the public demo.

Final release notes:

- The project is ready for a first public GitHub pass after replacing demo media and repository metadata.
- The app remains frontend-only with React, TypeScript, Vite, and no backend.
- The full test suite passes with 42 tests across 11 files.

Suggested next steps after public release:

- Record and compress the four README demo GIFs.
- Replace the repository placeholder in `package.json`.
- Enable GitHub Pages and verify the deployed URL.
- Add screenshots to GitHub social preview if desired.
- Create a first release tag once README links and demo media are verified.
