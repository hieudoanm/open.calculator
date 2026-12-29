# 08 — Tech stack

## Application

- React 19 + TypeScript + Vite — the entire product UI
- Tauri v2 — Android/iOS/desktop shells around the production web bundle
- Tailwind-style utility CSS with the shared theme tokens

## Data

- Bundled JSON datasets (CPI history, currencies) — no runtime fetching

## Toolchain

- Node 26 + pnpm 12 workspaces + Turborepo; exact-pinned dependencies
- Vitest for unit tests; ESLint + tsc for static checks
- Rust toolchain for the Tauri host; Android SDK/NDK and Xcode for shells
- `scripts/tauri-mobile-orient.mjs` — post-init portrait patch

## Site

- Next.js static export (`packages/landing`) → GitHub Pages
