# 05 — Data model

Open Math keeps no user data. All state is ephemeral component state; the
only persistent artifacts are the bundled datasets.

## Bundled datasets (`src/data/inflation/`)

- `history.json` — annual CPI index values per country and year, migrated
  from the upstream inflation data set
- `countries_currencies.json` — country → currency mapping
- `currencies.json` — currency metadata (code, symbol, formatting hints)

## Domain types (conceptual)

- **Calculator state** — current display value, pending operator, stored
  operand, fresh-input flag
- **Split group** — list of participants with paid amounts; derived net
  balance per participant; derived transfer list `(from, to, amount)`
- **Tax input** — country, gross annual income; derived bracket breakdown,
  total tax, effective rate, net income
- **Inflation query** — country, amount, from-year, to-year; derived
  converted amount and cumulative factor

## Invariants

- CPI lookups never extrapolate: years outside the dataset range are
  rejected or clamped explicitly
- Settlement transfers always sum to zero net across participants
- Tax brackets are static versioned tables bundled with the app
