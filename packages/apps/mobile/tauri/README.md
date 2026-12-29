# Open Math mobile app

React + Vite + TypeScript calculator collection wrapped by Tauri v2.

Included tools:

- Standard calculator with keyboard support
- Split Bill equal-split and settlement calculator
- Currency converter with live rates and offline fallback rates
- Income tax estimators for Vietnam, the United Kingdom, the United States and
  Germany
- CPI inflation calculator using the migrated annual country data set

The interface is monochrome black/white/gray. Semantic colors are reserved for
success, warning, info and error states.

## Commands

```bash
pnpm install          # install workspace dependencies from the repository root
pnpm dev              # run the Vite web app on localhost:1420
pnpm build            # type-check and create the production frontend bundle
pnpm test             # run unit tests with enforced coverage
pnpm e2e:screenshots  # capture screenshots from the production build
pnpm lint             # run ESLint
pnpm typecheck        # run TypeScript checks
pnpm tauri dev        # run the desktop Tauri shell
pnpm tauri android dev
pnpm tauri ios dev
```

Screenshots are written to `screenshots/`; run `pnpm build` first when `dist/`
is stale.

Generate or refresh mobile projects with:

```bash
pnpm tauri android init
pnpm tauri ios init
```

Both init commands run `scripts/tauri-mobile-orient.mjs` to keep generated
mobile projects portrait-oriented. Generated `src-tauri/gen/` projects are
ignored by git.

iOS builds require Xcode, CocoaPods and the Rust Tauri CLI shim
(`cargo install tauri-cli --version 2.13.1 --locked`) because the generated
Xcode build phase invokes `cargo tauri`. Simulator builds require an iOS
Simulator runtime matching the Xcode SDK. Device builds require a configured
Apple development team; set `APPLE_DEVELOPMENT_TEAM` or
`bundle > iOS > developmentTeam` before signing.
