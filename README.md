# Open Math

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Topics: `calculator`, `mathematics`, `tauri`, `react`, `typescript`, `android`,
`ios`

Open Math is a local-first collection of everyday mathematics tools. The current
product is a Tauri mobile application with a standard calculator, bill
splitting, currency conversion, income-tax estimators and a CPI inflation
calculator.

## Screenshots

| Calculator | Split bill | Currency | Tax | Inflation |
| --- | --- | --- | --- | --- |
| ![Standard calculator](packages/apps/cross/tauri/screenshots/00-calculator.png) | ![Bill splitting](packages/apps/cross/tauri/screenshots/01-split-bill.png) | ![Currency conversion](packages/apps/cross/tauri/screenshots/02-currency.png) | ![Income-tax estimator](packages/apps/cross/tauri/screenshots/03-tax.png) | ![CPI inflation calculator](packages/apps/cross/tauri/screenshots/04-inflation.png) |

## Mobile builds

```bash
cd packages/apps/cross/tauri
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

See [CONTRIBUTING.md](CONTRIBUTING.md).
## License

[MIT](LICENSE)
