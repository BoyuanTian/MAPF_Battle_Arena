# Contributing

Thanks for helping improve MAPF Battle Arena.

## Local Setup

```bash
npm install
npm run dev
```

## Tests

```bash
npm test
npm run build
```

Please keep tests fast and focused. Algorithm changes should usually include Vitest coverage.

## Feature Ideas

Open an issue before large changes, especially for new algorithms or UI flows. Good first contributions include:

- new scenario presets
- clearer diagnostics
- README/demo improvements
- small accessibility and responsive layout fixes
- focused algorithm tests

## Coding Style

- Keep algorithm logic separate from React components.
- Prefer small TypeScript modules with explicit types.
- Preserve existing scenarios and public demo flows.
- Avoid adding dependencies unless they clearly improve the project.
- Keep the app frontend-only.

## Scenario Presets

Scenario contributions are welcome. A useful preset should have a clear teaching goal, such as a vertex conflict, edge conflict, narrow corridor, warehouse aisle, or CBS resolution demo.
