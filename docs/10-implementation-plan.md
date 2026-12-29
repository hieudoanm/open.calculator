# 10 — Implementation plan

## Completed milestones

1. Monorepo scaffold: pnpm/turbo workspace, landing package, CI skeleton
2. Core calculator with keyboard support
3. Split Bill equal-split and settlement modes
4. Income-tax estimators for Vietnam, the UK, the US and Germany
5. CPI inflation tool with migrated datasets
6. Tauri v2 mobile shells; portrait orientation patch; CI APK/xcarchive
7. Rolling-release automation (`ci-release`) and install scripts

## Near-term

- Keep bracket tables current as tax years change (versioned updates with
  tests pinning boundary values)
- Extend CPI history as new annual data is published

## Possible later

- Additional countries for tax estimation, driven by demand
- Currency conversion using static bundled rates (still offline)
- Desktop shell polish if usage justifies it

## Explicitly deferred

- Accounts, sync, history persistence, cloud anything
