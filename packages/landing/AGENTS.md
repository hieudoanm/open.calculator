# AGENTS.md — packages/landing

Next.js 16 App Router static export + Tailwind CSS v4 + daisyUI 5. The site is
deployed to GitHub Pages at `https://hieudoanm.github.io/open.calculator/` with
production `basePath`/`assetPrefix` set to `/open.calculator`.

## Commands

```bash
pnpm dev          # development server
pnpm build        # static export → out/
pnpm lint
pnpm typecheck
pnpm test
pnpm format:check
pnpm e2e:screenshots  # after pnpm build
```

## Structure

- `src/app/` — metadata, static routes, global styles and sitemap
- `src/components/molecules/` — shared open.* landing molecules; pass content
  via props rather than forking them
- `src/data/tools.ts` — launch-tool catalog shared by the page and tests
- `src/lib/paths.ts` — production GitHub Pages base path
- `public/` — synchronized monochrome brand assets and static files copied into
  the export
- `e2e/screenshots.mjs` — Playwright production screenshot capture
- `screenshots/` — generated landing screenshots; do not hand-edit

## Conventions

- Keep `output: 'export'`; no server features, API routes or runtime data
  fetching.
- Keep the site static, local-first and lightweight.
- Use Tailwind/daisyUI for application chrome. DaisyUI themes are
  `openmath-light`/`openmath-dark`; buttons are fully rounded monochrome pills.
- Keep light/dark theme state local to `localStorage` under `openmath-theme`.
- Update tests when changing user-facing catalog data or shared molecule usage.
- `pnpm test` enforces 80% statement, branch, function and line coverage.

## Validation

`pnpm typecheck` + `pnpm lint` + `pnpm test` + `pnpm build`. The production
build must produce `out/`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
