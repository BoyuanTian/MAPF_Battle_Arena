# Demo Recording Guide

Use this guide to record short GIFs or videos for the README and GitHub Pages.

## General Tips

- Keep recordings short: 8-12 seconds is usually enough.
- Use a browser width that shows the grid and right-side panels clearly.
- Start from a loaded preset so the first frame is immediately understandable.
- Avoid huge hard cases for README demos.
- Keep GIFs compressed and replace the placeholders in `docs/assets/`.

## A. Conflict Visualization Demo

1. Load `Empty Swap` or `Vertex Conflict Demo`.
2. Select `Independent A*`.
3. Run the planner.
4. Show the Conflict Log and conflict highlighting on the grid.
5. Record 8-12 seconds while stepping through the timeline.

Suggested output: `docs/assets/demo-conflict.gif`

## B. Prioritized Search Demo

1. Load `Prioritized Success`.
2. Run `Independent A*` first to show conflicts.
3. Switch to `Prioritized`.
4. Run again to show conflict reduction or a conflict-free solution.
5. Show the diagnostics panel if waits or detours appear.

Suggested output: `docs/assets/demo-prioritized.gif`

## C. CBS Demo

1. Load `Vertex Conflict Demo` or `Empty Swap`.
2. Run `Compare`.
3. Show Independent A* conflict, Prioritized Search behavior, and CBS solution.
4. Scroll to the CBS constraint-tree panel.
5. Record the conflict-free CBS result and the tree summary.

Suggested output: `docs/assets/demo-cbs.gif`

## D. Scenario Import/Export Demo

1. Load any preset.
2. Export the scenario.
3. Clear all.
4. Import the saved scenario.
5. Run a planner again.

Suggested output: `docs/assets/demo-scenarios.gif`

## Suggested Tools

- macOS Screenshot toolbar: press `Shift` + `Command` + `5`.
- QuickTime Player screen recording.
- Convert video to GIF with tools such as `ffmpeg`, Gifski, or ezgif.com.

Example `ffmpeg` command:

```bash
ffmpeg -i input.mov -vf "fps=12,scale=1200:-1:flags=lanczos" -loop 0 output.gif
```

Actual GIFs are not required for Stage 6. The repository includes placeholders that should be replaced after recording.
