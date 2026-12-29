# 01 — Requirements

## Functional

- Standard arithmetic calculator with keyboard support: chained operations,
  decimal input, sign inversion, percent, clear/clear-entry and repeated equals
- Split Bill: equal split among N people plus shared-expense settlement (who
  paid/owes what → practical minimal transfer suggestions)
- Currency conversion between supported fiat currencies, with optional live
  rates from `open.er-api.com` and an offline fallback snapshot
- Income-tax estimation for Vietnam, the United Kingdom, the United States and
  Germany, including country-specific deductions/contributions where modeled
- CPI inflation comparison: convert an amount between years for a given country
  using the bundled annual CPI-rate dataset
- Currency display consistent with the selected currency where `Intl` supports
  it

## Non-functional

- Local-first: calculation inputs never leave the device; there is no backend or
  required network access
- Optional network use is limited to the documented public currency-rates
  endpoint and must degrade to fallback rates
- Deterministic: identical inputs produce identical outputs; calculation logic
  is pure TypeScript in `src/utils/`, independent of React
- Mobile-first: monochrome black/white/gray UI; color is reserved for success,
  warning, info and error states
- Coverage: mobile and landing test suites enforce at least 80% statement,
  branch, function and line coverage in their configured scopes

## Non-goals

- Accounts, analytics, telemetry or cloud synchronization
- Professional tax, accounting or financial advice — estimates are indicative
- Server-side calculation APIs or foreign-exchange execution

## Platform

- Android (Tauri v2, APK) and iOS (Tauri v2, unsigned xcarchive in CI)
- Node 26 + pnpm 12 workspace; React 19 + Vite + TypeScript front end
- GitHub Pages for the static landing site
