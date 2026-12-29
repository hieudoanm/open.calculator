# Open Math

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Topics: `calculator`, `mathematics`, `tauri`, `react`, `typescript`, `android`,
`ios`

Open Math is a local-first collection of everyday mathematics tools. The current
product is a Tauri mobile application with a standard calculator, bill
splitting, currency conversion, income-tax estimators and a CPI inflation
calculator.

## Repository layout

| Path                          | Component                                      | Stack                           |
| ----------------------------- | ---------------------------------------------- | ------------------------------- |
| `packages/apps/mobile/tauri/` | Mobile mathematics application                 | React 19, Vite, Tauri v2, Rust  |
| `packages/landing/`           | Marketing and downloads site                   | Next.js 16 static export, React |
| `assets/`                     | Branding masters and generated rasters         | SVG/PNG                         |
| `docs/`                       | Product and engineering documentation          | Markdown                        |
| `.github/`                    | CI, release automation and community templates | GitHub Actions                  |

## Development

```bash
pnpm install
pnpm dev          # all workspace dev servers through turbo
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm screenshots  # regenerate package screenshots with Playwright
make verify       # full local verification gate
```

Screenshot output lands in `packages/landing/screenshots/` and
`packages/apps/mobile/tauri/screenshots/`.

Run only the mobile application:

```bash
pnpm --filter @open.calculator/mobile-tauri dev
pnpm --filter @open.calculator/mobile-tauri build
```

Run only the landing site:

```bash
pnpm --filter @open.calculator/landing dev
pnpm --filter @open.calculator/landing build
```

## Mobile builds

```bash
cd packages/apps/mobile/tauri
pnpm tauri:dev
pnpm tauri:android:init    # requires Android SDK + NDK
pnpm tauri:android:dev
pnpm tauri:ios:init        # requires Xcode tooling
pnpm tauri:ios:dev
```

Install or sideload the Android artifact:

```bash
scripts/install.sh              # download latest Android release artifact
scripts/install.sh --all        # download Android and unsigned iOS artifacts
scripts/install-local.sh        # build this checkout and install/copy the APK
scripts/install-local.sh --all  # build Android and unsigned iOS artifacts
```

Both scripts use adb automatically when exactly one authorized Android device is
connected; otherwise they copy the APK to `~/Downloads` for manual sideloading.

CI is designed to publish rolling mobile artifacts in the `latest` release:

- `open-math-android.apk` — Android debug/test build
- `open-math-ios.xcarchive.zip` — unsigned iOS archive

The iOS archive is not an installable `.ipa`; exporting one requires Apple
signing credentials and provisioning. See
[`docs/11-deployment.md`](docs/11-deployment.md).

## Contributing

Please read [`CONTRIBUTING.md`](CONTRIBUTING.md). Keep the product local-first:
no accounts, analytics, telemetry or required backend.

## License

[MIT](LICENSE)
