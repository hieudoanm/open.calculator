# 12 — Operations

## What there is to operate

Almost nothing: Open Math has no backend, database, or runtime service.
Operations reduce to CI health, release freshness and data currency.

## Recurring tasks

- **Tax table updates** — when a supported country's tax year changes,
  update the bundled brackets and pin boundary values in `tax.test.ts`
- **CPI data updates** — append new annual index values to
  `src/data/inflation/history.json` when published
- **Dependency maintenance** — Renovate handles pinning; verify
  `pnpm test` stays green on upgrade PRs

## CI/CD

- `ci-mobile` / `ci-landing` run on relevant path changes; `ci-release` is
  manually dispatched and collects the newest green artifacts
- The iOS xcarchive is unsigned by design; never commit signing material

## Security posture

- No user data is collected or transmitted — the privacy surface is nil
- No secrets in the repo: no keystores, provisioning profiles or tokens
- Content in `SECURITY.md` governs vulnerability reporting

## Failure modes

- A bad dataset edit breaks unit tests before it ships — the datasets are
  compile-time inputs, so corrupt data fails the build, not the user
