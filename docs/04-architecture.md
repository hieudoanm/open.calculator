# 04 — Architecture

Open Math is a pnpm/turbo monorepo.

## Packages

- `packages/apps/mobile/tauri` — React + Vite application wrapped in a thin
  Tauri v2 shell. Calculation logic lives in `src/utils/`; screens live in
  `src/components/`; inflation datasets live in `src/data/inflation/`.
- `packages/landing` — static Next.js marketing/downloads site exported to
  `out/` for GitHub Pages. It uses the shared open.* molecule components and
  monochrome light/dark daisyUI themes.
- `assets/` — canonical monochrome SVG brand masters plus raster generation and
  package synchronization scripts.

## Layering

```
src/components/   screens (Calculator, SplitBill, Currency, Tax, Inflation)
      ↓ imports
src/utils/        pure calculation/rate modules — no React, no DOM, no Tauri
      ↓ imports
src/data/         bundled datasets (CPI history, currencies)
```

The Tauri host in `src-tauri/` owns no domain logic: it packages the production
Vite bundle (`frontendDist: ../dist`) into Android/iOS shells.

## Data flow

Calculator, split-bill, tax and inflation calculations run entirely locally.
Currency initializes with bundled fallback rates, then optionally fetches public
live rates in the background. The amount and selected currencies are not sent to
the rates endpoint. Nothing persists beyond component state.

## Generated code

Tauri's generated Android/iOS projects under `src-tauri/gen/` are build
artifacts and are not committed. CI regenerates them with `tauri android init` /
`tauri ios init`, then applies `scripts/tauri-mobile-orient.mjs` for portrait
orientation.
