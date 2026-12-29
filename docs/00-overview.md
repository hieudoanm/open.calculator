# 00 — Overview

Open Math is a local-first collection of everyday mathematics tools packaged as
a mobile application and a static landing site.

## Product

The application combines five practical tools in one offline-friendly shell:

1. **Calculator** — standard arithmetic with chained operations and keyboard
   support.
2. **Split Bill** — equal bill splitting, tip/tax totals and minimal transfers
   for shared expenses.
3. **Currency** — fiat currency conversion using live rates when available and
   an offline fallback snapshot otherwise.
4. **Tax** — income-tax estimates for Vietnam, the United Kingdom, the United
   States and Germany.
5. **Inflation** — CPI-based purchasing-power comparisons across countries and
   years.

## Product principles

- **Local-first** — calculations run in the application webview; there is no
  account system, backend service, analytics pipeline or cloud synchronization.
- **Mobile-first** — primary interactions are large touch targets arranged for
  one-handed phone use.
- **Deterministic domain logic** — calculation rules live in pure TypeScript
  modules that can be tested independently of React and Tauri.
- **Graceful degradation** — currency conversion remains useful offline through
  bundled fallback rates; inflation data is bundled locally.
- **Transparent limitations** — tax outputs are estimates, not professional
  financial advice; currency fallback rates are explicitly labeled.

## Users

- People splitting restaurant, household or travel expenses.
- Mobile users who need a dependable calculator without opening a browser.
- Users comparing income-tax outcomes across supported countries.
- Users converting currencies while traveling or working across markets.
- Users who want a quick CPI purchasing-power estimate.

## Non-goals

- Accounting, tax filing, investment advice or foreign-exchange execution.
- Real-time financial market guarantees.
- User accounts, social features, cloud backup or telemetry.
- Server-side calculation APIs.
