# 02 — Features

## Calculator

- Basic arithmetic: add, subtract, multiply, divide
- Chained evaluation with immediate-execution semantics
- Decimal input, sign inversion, percent conversion
- Keyboard support for digits, operators, Enter and Escape
- Clear (all) and clear-entry behaviour

## Split Bill

- Equal split: total amount divided among a configurable number of people
- Settlement mode: enter each participant's paid amount; the tool computes
  net balances and a minimal set of transfers to settle the group
- Per-person rounding consistent with the chosen currency

## Income tax

- Country selector: Vietnam, United Kingdom, United States, Germany
- Gross annual income input; progressive bracket computation per country
- Effective rate and take-home summary
- Bracket tables bundled in the app — no external lookups

## CPI inflation

- Country selector backed by the migrated CPI history dataset
- Convert an amount from one year to another within the same country
- Shows cumulative inflation factor over the selected period
- Country/currency metadata drives formatting

## Shell and navigation

- Bottom-tab navigation between tools with hash routing
- Portrait-first mobile layout; orientation enforced in generated projects
- Light/dark theme following the shared design system
