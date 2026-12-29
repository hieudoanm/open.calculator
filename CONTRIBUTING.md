# Contributing

Thanks for helping improve Open Math.

## Development setup

```bash
git clone https://github.com/hieudoanm/open.calculator.git
cd open.calculator
pnpm install
pnpm dev
```

Use Node.js `26.15.1` and pnpm `12.30.1`. Mobile work additionally requires the
Rust, Android and/or Xcode toolchains described in `docs/11-deployment.md`.

## Before opening a pull request

Run:

```bash
make verify
```

At minimum, application changes should pass `pnpm lint`, `pnpm typecheck`,
`pnpm test` and `pnpm build`. `pnpm test` enforces at least 80% coverage in both
JavaScript packages.

## Commit style

This repository uses conventional commits. Husky installs local hooks during
`pnpm install`:

- lint-staged formats staged files before commit
- commitlint validates the commit message

Do not add AI attribution or co-author trailers.

## Product constraints

- Keep calculations accurate, deterministic and covered by unit tests.
- Keep the mobile interface monochrome; reserve color for semantic states.
- Keep the application local-first; do not add accounts, analytics, telemetry or
  a required backend.
- Keep the Tauri shell thin; application logic belongs in shared frontend code.
- Keep dependencies pinned exactly.

## Documentation

Update `docs/` when changing behavior, architecture, mobile packaging or
operations. Update `AGENTS.md` when commands or repository conventions change.
