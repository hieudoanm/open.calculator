# 06 — API specification

Open Math exposes no first-party network API. The only third-party runtime
integration is the public currency-rates endpoint. Internal module contracts are
pure TypeScript functions under `src/utils/`.

## Third-party currency endpoint

```text
GET https://open.er-api.com/v6/latest/VND
```

Expected payloads contain `result: "success"`, a `rates` object and an update
timestamp. The client rejects HTTP errors and malformed payloads, keeps only
numeric rates, forces `VND` to `1` when absent and falls back to bundled rates
on failure. No user input or authentication is sent.

## `utils/calculator.ts`

Calculator state machine: digit entry, operator application, evaluation,
percent, sign inversion, clear operations and repeated equals. Keyboard events
map onto the same operations as button presses.

## `utils/splitBill.ts`

- Equal split of bill/tip/tax totals across N participants
- Settlement from paid/owed amounts into net balances and a greedy transfer list
- Plain-text summary generation

## `utils/currency.ts`

- `fallbackRates()` returns the bundled VND-base snapshot
- `convert(amount, from, to, rates)` performs pure conversion
- `fetchLiveRates()` validates the public rates payload
- `money()` and `fmt()` centralize numeric/currency formatting

## `utils/tax.ts`

Country-specific estimation functions return display-ready result boxes with
rows, optional bracket tables and caveat notes.

## `utils/inflation.ts`

`calculateInflation(data, startYear, endYear, amount)` compounds annual rates
and returns `null` for missing or invalid ranges.

## Tauri boundary

No custom Tauri commands: the shell renders the web bundle and nothing more.
There is intentionally no Rust-side domain API.
