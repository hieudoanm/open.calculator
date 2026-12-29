# packages/apps/mobile — Open Math mobile app

The mobile application is a React 19 + Vite + TypeScript single-page app wrapped
by a Tauri v2 shell for Android/iOS/desktop.

## Layout

- `tauri/` (`@open.calculator/mobile-tauri`) — the application:
  - `src/components/` — calculator, split-bill, currency, tax and inflation
    screens
  - `src/utils/` — deterministic calculation and currency-rate logic
  - `src/data/inflation/` — CPI, country and currency datasets
  - `src-tauri/` — Tauri v2 host; generated `gen/` is ignored
  - `scripts/tauri-mobile-orient.mjs` — post-init portrait patch
  - `e2e/` + `screenshots/` — Playwright screenshot capture and outputs

## Commands

Run inside `tauri/` or use `pnpm --filter @open.calculator/mobile-tauri <script>`:

```bash
pnpm dev
pnpm build
pnpm tauri:dev
pnpm tauri:android:{init,dev,build}   # requires Android SDK + NDK
pnpm tauri:ios:{init,dev,build}       # requires Xcode tooling
pnpm lint && pnpm typecheck && pnpm test
pnpm e2e:screenshots                    # after pnpm build
```
