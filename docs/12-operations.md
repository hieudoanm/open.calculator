# 12 — Operations

## What there is to operate

Open Math has no backend, database or runtime service. Operations reduce to CI
health, release freshness, asset synchronization and reference-data currency.

## Routine commands

```bash
pnpm install
pnpm dev
make verify
pnpm screenshots
assets/svg-to-png.sh
assets/sync-assets.sh
scripts/release.sh latest
```

## Recurring tasks

- **Tax table updates** — when a supported country's tax year changes, update
  the bundled rules and pin boundary values in `tax.test.ts`
- **CPI data updates** — append new annual rates to
  `src/data/inflation/history.json` when published
- **Currency fallback updates** — refresh the snapshot deliberately; live rates
  remain an optional runtime refresh, not a requirement
- **Brand updates** — edit only `assets/branding/svg/` masters, then regenerate
  and synchronize derived files
- **Screenshot updates** — run `pnpm build` followed by `pnpm screenshots`;
  outputs are regenerated with Playwright in `packages/landing/screenshots/` and
  `packages/apps/mobile/tauri/screenshots/`
- **Dependency maintenance** — Renovate handles pinning; verify tests and builds
  stay green on upgrade PRs

## CI/CD and releases

`ci-mobile` and `ci-landing` run on relevant path changes. `ci-release` is
manually dispatched and collects the newest green artifacts into rolling
`latest`. Never commit signing material or generated mobile projects.

## Security posture

- Calculation input is not collected or transmitted
- Optional network access is limited to the documented public currency endpoint
- No secrets in the repo: no keystores, provisioning profiles or tokens
- `SECURITY.md` governs vulnerability reporting

## Failure modes

- Currency network failure intentionally degrades to labeled fallback rates
- Corrupt bundled datasets fail typechecking/builds or unit tests before release
- Missing Android/iOS toolchains are environment setup failures, not app runtime
  failures; see package READMEs for prerequisites
