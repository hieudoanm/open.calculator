# AGENTS.md — @open.calculator/mobile-tauri

React 19 + Vite + TypeScript calculator application wrapped in a Tauri v2 shell
for Android/iOS/desktop.

## Structure

- `src/App.tsx` — bottom-tab tool navigation and hash routing
- `src/components/` — calculator, split-bill, currency, tax and inflation
  screens
- `src/utils/` — deterministic calculation and currency-rate logic; keep domain
  logic here and test it
- `src/data/inflation/` — migrated CPI, country and currency datasets
- `src/types/` — shared TypeScript types
- `src-tauri/` — thin Tauri v2 host; generated `gen/` and `target/` are ignored
- `scripts/tauri-mobile-orient.mjs` — post-init portrait patch for generated
  projects
- `e2e/screenshots.mjs` — Playwright production screenshot capture
- `screenshots/` — generated mobile tool screenshots; do not hand-edit
- `public/` — static assets copied into the Vite build

## Commands

```bash
pnpm dev                  # Vite dev server on :1420
pnpm build                # tsc + vite production build -> dist/
pnpm test                 # Vitest unit tests with enforced 80% coverage
pnpm lint && pnpm typecheck
pnpm format:check
pnpm e2e:screenshots      # after pnpm build
pnpm tauri:dev            # Tauri shell against the dev server
pnpm tauri:android:{init,dev,build}   # requires Android SDK + NDK
pnpm tauri:ios:{init,dev,build}       # requires Xcode tooling
```

## Conventions

- Keep calculation logic deterministic, local and independent of React.
- Keep styling monochrome black/white/gray; semantic colors are only for
  success, warning, info and error states.
- Currency may use the documented public rates endpoint only as an optional
  refresh; offline fallback behavior must remain.
- Add or update Vitest coverage when changing calculation behavior.
- Do not commit generated `src-tauri/gen/` projects, signing secrets or
  keystores.
- iOS archives are unsigned in CI; installable IPAs require Apple signing
  credentials.
- The mobile UI is portrait-first. `pnpm tauri:*:init` runs the orientation
  patch.
