# 11 — Deployment

## Mobile artifacts

- `ci-mobile` builds the Android APK and an unsigned iOS xcarchive from freshly
  generated Tauri projects (`src-tauri/gen/` is never committed)
- `ci-release` collects mobile artifacts into the rolling `latest` release as
  `open-math-android.apk` and `open-math-ios.xcarchive.zip`
- `scripts/release.sh [tag] [ref]` dispatches a release build

## Install paths

- `scripts/install.sh [--android|--ios|--all]` downloads release artifacts. In
  Android mode it installs with adb when one authorized device is available
  unless `--download-only` is passed.
- `scripts/install-local.sh [--android|--ios|--all]` builds local artifacts. In
  Android mode it installs with adb or copies the APK for sideloading; iOS
  output is an unsigned archive zip for Xcode export/signing.
- Both scripts support `--help` and the Android device can be selected with
  `--device SERIAL` or `ANDROID_SERIAL`.

## Landing site

`packages/landing` is a static export deployed to GitHub Pages at
`https://hieudoanm.github.io/open.calculator/` by `ci-landing`. Production asset URLs
use the `/open.calculator` base path.

## Signing

- Android APKs from CI are debug/test builds; release signing requires keystore
  secrets intentionally outside the repo
- iOS archives are unsigned; installable IPAs require Apple credentials,
  provisioning and Xcode export
