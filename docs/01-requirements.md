# 01 — Requirements

## Functional

- Standard arithmetic calculator with keyboard support: chained operations,
  decimal input, sign inversion, percent, clear/clear-entry
- Split Bill: equal split among N people plus shared-expense settlement
  (who paid what → minimal transfer suggestions)
- Income-tax estimation for Vietnam, the United Kingdom, the United States
  and Germany from gross annual income
- CPI inflation comparison: convert an amount between years for a given
  country using the bundled annual CPI dataset
- Currency display consistent with each country's currency

## Non-functional

- Local-first: every calculation runs in the webview; no backend, no network
- Deterministic: identical inputs produce identical outputs; calculation
  logic is pure TypeScript in `src/utils/`, independent of React
- Mobile-first: portrait-oriented Android/iOS shells via Tauri v2; the same
  production bundle serves the desktop shell and web preview
- Offline-capable: the CPI dataset is bundled, not fetched

## Non-goals

- Accounts, analytics, telemetry or cloud synchronization
- Professional tax, accounting or financial advice — estimates are indicative
- Server-side calculation APIs

## Platform

- Android (Tauri v2, APK) and iOS (Tauri v2, unsigned xcarchive in CI)
- Node 26 + pnpm 12 workspace; React 19 + Vite + TypeScript front end
- GitHub Pages for the static landing site
