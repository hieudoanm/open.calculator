# AGENTS.md — open.calculator

Open Math is a pnpm/turbo monorepo. The active product is
`packages/apps/mobile/tauri`, a React 19 + Vite + TypeScript application wrapped
in a Tauri v2 mobile shell. `packages/landing` is the Next.js static-export
marketing/downloads site.

## Structure

- `packages/apps/mobile/tauri/` — `@open.calculator/mobile-tauri`; calculator,
  split-bill, currency, tax and CPI inflation tools. Domain logic lives in
  `src/utils/`.
- `packages/apps/mobile/tauri/src/components/` — tool screens and the calculator
  UI.
- `packages/apps/mobile/tauri/src/data/inflation/` — migrated
  CPI/country/currency datasets.
- `packages/apps/mobile/tauri/src-tauri/` — thin Tauri v2 host. Generated `gen/`
  mobile projects and `target/` are ignored.
- `packages/apps/mobile/tauri/scripts/tauri-mobile-orient.mjs` — post-init
  portrait-orientation patch for generated Android/iOS projects.
- `packages/apps/mobile/tauri/e2e/` + `screenshots/` — Playwright capture script
  and generated mobile tool screenshots.
- `packages/landing/` — `@open.calculator/landing`; static marketing/downloads site.
  Package-local Playwright captures live in `e2e/` and `screenshots/`.
- `assets/` — canonical black-and-white branding sources; generated rasters and
  package copies must be regenerated, not hand-edited.
- `docs/` — product and engineering documentation.
- `.github/workflows/` — mobile, landing and rolling-release automation.
- `.husky/` + root lint-staged/commitlint config — formatting and conventional
  commit hooks.

## Commands

```bash
pnpm install
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm screenshots  # production Playwright screenshots in package screenshots/ dirs
pnpm format
make verify
```

Package-scoped examples:

```bash
pnpm --filter @open.calculator/mobile-tauri dev
pnpm --filter @open.calculator/mobile-tauri build
pnpm --filter @open.calculator/landing dev
pnpm --filter @open.calculator/landing build
```

## Conventions

- Keep the product local-first: no accounts, analytics, telemetry or required
  backend. Currency may optionally refresh public rates but must retain an
  offline fallback.
- Keep the mobile UI monochrome black/white/gray; use semantic colors only for
  success, warning, info and error states.
- Keep the Tauri shell thin; calculation logic belongs in testable TypeScript
  modules under `src/utils/`.
- Dependencies are pinned exactly. Keep the root `pnpm-lock.yaml` committed.
- The landing site must remain a static export; no API routes or server runtime.
- Commits use conventional-commit messages. Do not add AI attribution.
- Do not commit generated `src-tauri/gen/` files, signing certificates,
  provisioning profiles, keystores or other secrets.
- iOS CI produces an unsigned xcarchive because installable IPAs require Apple
  signing credentials.
- Update `docs/` and package `AGENTS.md` files when commands, architecture or
  behavior change.

## Validation

`make verify` is the full local gate. `pnpm test` runs enforced coverage in both
JS packages. At minimum, `pnpm lint`, `pnpm typecheck`, `pnpm test` and
`pnpm build` should pass; Rust shell changes also need cargo fmt/clippy.
