# 05 — Data model

Open Math keeps no user data. State is ephemeral component state; persistent
inputs are bundled reference data rather than user records.

## Bundled datasets

- `src/data/inflation/history.json` — annual CPI-rate values per country/year
- `src/data/inflation/countries_currencies.json` — country → currency mapping
- `src/data/inflation/currencies.json` — currency metadata
- `src/utils/currency.ts` — fallback fiat-rate snapshot normalized to a VND base

## Domain types (conceptual)

- **Calculator state** — display value, accumulator, pending operator, overwrite
  flag and repeated-operation state
- **Split person** — name, paid amount and owed amount; net position is
  `paid − owed`
- **Settlement** — `(from, to, amount)` transfer tuple
- **Currency rates** — `Record<code, unitsPerVnd>`; conversion is
  `amount × rate[to] / rate[from]`
- **Tax input** — country and country-specific gross/net, dependent, insurance
  or filing-status inputs
- **Inflation query** — country, amount, start year and target year; derived
  adjusted amount, cumulative/average rates and health class

## Invariants

- CPI calculations compound start-year-inclusive to end-year-exclusive and
  return no result when data is missing
- Settlement transfers sum to zero net across participants within rounding
  tolerance
- Tax rules are static versioned approximations bundled with the app
- Currency conversion returns `null` for missing or zero rates
