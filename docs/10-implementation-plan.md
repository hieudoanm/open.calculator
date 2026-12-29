# 10 — Implementation plan

## Completed milestones

1. Monorepo scaffold: pnpm/turbo workspace, landing package, CI skeleton
2. Core calculator with keyboard support
3. Split Bill equal-split and settlement modes
4. Currency converter with live-rate refresh and offline fallback
5. Income-tax estimators for Vietnam, the UK, the US and Germany
6. CPI inflation tool with migrated datasets
7. Monochrome mobile UI and monochrome brand/asset pipeline
8. Tauri v2 mobile shells; portrait orientation patch; CI APK/xcarchive
9. Rolling-release automation and install scripts

## Near-term

- Exercise release artifacts on physical devices after the first rolling release
- Keep bracket tables current as tax years change, with tests pinning boundary
  values
- Refresh fallback currency rates deliberately and label snapshot provenance
- Extend CPI history as new annual data is published

## Possible later

- Additional countries for tax estimation when rules can be maintained
- Local-only calculation history behind an explicit clear control
- Desktop shell polish if usage justifies it

## Explicitly deferred

- Accounts, synchronization, telemetry and cloud services
- Tax filing, payments, trading or foreign-exchange execution
