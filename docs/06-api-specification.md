# 06 — API specification

Open Math exposes no network API. The internal module contract is the
`src/utils/` TypeScript surface — pure functions, unit-tested, independent
of React and Tauri.

## `utils/calculator.ts`

Calculator state machine: digit entry, operator application, evaluation,
percent, sign inversion, clear operations. Keyboard events map onto the
same operations as button presses.

## `utils/splitBill.ts`

- Equal split of a total across N participants
- Settlement: given paid amounts per participant, compute net balances and
  a minimal greedy transfer list that settles the group

## `utils/tax.ts`

- Progressive bracket tax estimation per supported country
  (Vietnam, United Kingdom, United States, Germany)
- Returns bracket breakdown, total tax, effective rate and net income

## `utils/inflation.ts`

- CPI-based conversion of an amount between two years for one country
- Uses `history.json` indices; out-of-range queries are handled explicitly

## `utils/currency.ts`

- Amount formatting consistent with country/currency metadata

## Tauri boundary

No custom Tauri commands: the shell renders the web bundle and nothing
more. There is intentionally no Rust-side domain API.
