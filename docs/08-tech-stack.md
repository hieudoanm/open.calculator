# 08 — Tech stack

## Application

- React 19 + TypeScript + Vite — the entire product UI
- Tauri v2 — Android/iOS/desktop shells around the production web bundle
- Vanilla CSS custom properties for the monochrome mobile design system

## Data and network

- Bundled JSON CPI datasets and bundled currency fallback rates
- Optional unauthenticated public rates endpoint: `open.er-api.com`
- No first-party backend or database

## Toolchain

- Node 26 + pnpm 12 workspaces + Turborepo; exact-pinned dependencies
- Vitest with v8 coverage thresholds; ESLint + tsc for static checks
- Rust toolchain for the Tauri host; Android SDK/NDK and Xcode for shells
- `scripts/tauri-mobile-orient.mjs` — post-init portrait patch
- `rsvg-convert`, ImageMagick and `tauri icon` for brand/icon generation

## Site

- Next.js 16 static export (`packages/landing`) with Tailwind CSS/daisyUI,
  shared open.* landing molecules, `motion` reveal animations and `react-icons`,
  deployed to GitHub Pages
