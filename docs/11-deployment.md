# 11 — Deployment

## Mobile artifacts

- `ci-mobile` builds the Android APK and an unsigned iOS xcarchive from
  freshly generated Tauri projects (gen/ is never committed)
- `ci-release` collects mobile artifacts into the rolling `latest` release
  as `open-math-android.apk` and `open-math-ios.xcarchive.zip`
- `scripts/release.sh [tag] [ref]` dispatches a release build

## Install paths

- `scripts/install.sh` — downloads release artifacts for sideloading;
  Android via adb or manual install, iOS requires Xcode export/signing
- `scripts/install-local.sh` — builds the APK/xcarchive from the local
  checkout for development devices

## Landing site

- `packages/landing` is a static export deployed to GitHub Pages at
  `https://hieudoanm.github.io/open.math/` by `ci-landing`

## Signing

- Android APKs from CI are debug-signed; release signing requires keystore
  secrets that are intentionally not in CI
- iOS archives are unsigned; installable IPAs require Apple credentials
