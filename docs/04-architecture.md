# 04 — Architecture

Open Math is a pnpm/turbo monorepo.

## Packages

- `packages/apps/mobile/tauri` — React + Vite application wrapped in a thin
  Tauri v2 shell. Calculation logic lives in `src/utils/`; screens live in
  `src/components/`; inflation datasets live in `src/data/inflation/`.
- `packages/landing` — static Next.js marketing/downloads site exported to
  `out/` for GitHub Pages.

## Layering

```
src/components/   screens (Calculator, SplitBill, Tax, Inflation, Currency)
      ↓ imports
src/utils/        pure calculation modules — no React, no DOM, no Tauri
      ↓ imports
src/data/         bundled datasets (CPI history, currencies)
```

The Tauri host in `src-tauri/` owns no domain logic: it exists to package
the production Vite bundle (`frontendDist: ../dist`) into Android/iOS shells.

## Data flow

All calculations run locally in the webview. Nothing crosses the network;
nothing persists beyond component state. The CPI dataset is imported as
bundled JSON.

## Generated code

Tauri's generated Android/iOS projects under `src-tauri/gen/` are build
artifacts and are not committed. CI regenerates them with `tauri android
init` / `tauri ios init`, then applies `scripts/tauri-mobile-orient.mjs` for
portrait orientation.
