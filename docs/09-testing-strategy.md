# 09 — Testing strategy

## Coverage policy

`pnpm test` runs Vitest with coverage in both JavaScript packages. Each package
enforces at least 80% statements, branches, functions and lines in its
configured coverage scope. Do not weaken thresholds to make a change pass.

## Mobile unit tests

Calculation modules in `src/utils/` have sibling `*.test.ts` files:

- `calculator.test.ts` — state transitions, chained operations, repeated equals,
  decimal entry and error handling
- `splitBill.test.ts` — equal split, owed shares, settlements, formatting and
  summaries
- `currency.test.ts` — conversion, fallback normalization, formatting and live
  payload validation with stubbed `fetch`
- `tax.test.ts` — bracket boundaries and country-specific branches
- `inflation.test.ts` — compounding, missing data and health classifications
- `math-tools.test.ts` — shared tool metadata/helpers

Unit tests do not perform real network access.

## Landing tests

Landing tests cover the tool catalog, static page rendering, metadata, sitemap,
production/development base-path behavior, shared molecule rendering and the
light/dark theme toggle. Component tests run in jsdom with browser APIs such as
IntersectionObserver mocked; they do not perform network access.

## Production screenshot checks

Package-local Playwright scripts render the production artifacts in headless
Chromium. `pnpm screenshots` runs both capture suites; outputs are written to
`packages/landing/screenshots/` and `packages/apps/mobile/tauri/screenshots/`.
Run `pnpm build` first when `out/` or `dist/` is stale. These checks are visual
smoke tests and reference captures, not unit-test replacements.

## Static and shell gates

`make verify` runs format checks, lint, typecheck, coverage tests, production
builds and cargo fmt/clippy. CI additionally builds the Android APK and unsigned
iOS xcarchive from regenerated projects.

## Manual smoke tests

Before release, verify every tab, offline currency fallback, online currency
refresh, a missing inflation range and portrait orientation on a device or
emulator.
