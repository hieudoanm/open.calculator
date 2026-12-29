# 09 — Testing strategy

## Unit tests (Vitest)

Every calculation module in `src/utils/` has a sibling `*.test.ts`:

- `calculator.test.ts` — state-machine transitions, chained operations,
  edge cases (divide by zero, repeated equals, decimal entry)
- `splitBill.test.ts` — equal split rounding, settlement minimality,
  zero-sum invariant
- `tax.test.ts` — bracket boundaries and effective rates per country
- `inflation.test.ts` — CPI conversions, range handling
- `currency.test.ts`, `math-tools.test.ts` — formatting and helpers

## Static gates

`pnpm lint` + `pnpm typecheck` + `pnpm format:check` in CI; commitlint and
lint-staged through Husky hooks locally.

## Shell verification

- Android: CI builds the APK from a regenerated project
- iOS: CI builds an unsigned xcarchive (no signing credentials in CI)
- `make verify` is the full local gate

## Non-goals

- No network mocking: there is no network layer
- No device-farm testing; shells are thin and the web bundle is the product
