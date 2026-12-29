# 00 — Overview

Open Math is a local-first collection of everyday mathematics tools packaged as
a mobile application and a static landing site.

## Product

The application combines five practical tools in one offline-friendly shell:

1. **Calculator** — standard arithmetic with chained operations and keyboard
   support.
2. **Split Bill** — equal bill splitting, tip/tax totals and minimal transfers
   for shared expenses.
3. **Currency** — fiat conversion using live rates when available and a bundled
   fallback snapshot otherwise.
4. **Tax** — income-tax estimates for Vietnam, the United Kingdom, the United
   States and Germany.
5. **Inflation** — CPI-based purchasing-power comparisons across countries and
   years.

## Principles

- **Local-first** — calculations run in the webview; there are no accounts,
  analytics, telemetry, cloud synchronization or required backend.
- **Mobile-first** — large touch targets, bottom navigation and
  portrait-oriented generated mobile projects.
- **Deterministic domain logic** — calculation rules live in pure TypeScript
  modules independent of React and Tauri.
- **Graceful degradation** — currency remains useful offline through bundled
  fallback rates; inflation data is bundled locally.
- **Transparent limitations** — tax outputs are estimates, not professional
  advice; fallback currency rates are explicitly labeled.

## Non-goals

- Accounting, tax filing, investment advice or foreign-exchange execution
- Real-time financial-market guarantees
- Accounts, social features, cloud backup or telemetry
- Server-side calculation APIs
