# Open Math landing

Static marketing and downloads site for Open Math, built with Next.js static
export, Tailwind CSS and daisyUI. It uses the shared monochrome open.* landing
design system with light/dark themes and fully rounded actions.

```bash
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
pnpm test             # Vitest with enforced coverage
pnpm e2e:screenshots  # capture screenshots from the static export
```

Production builds emit `out/` and are deployed to GitHub Pages at
`https://hieudoanm.github.io/open.calculator/`. Screenshots are written to
`screenshots/`; run `pnpm build` first when `out/` is stale.
