#!/usr/bin/env bash
#
# install-local.sh — Build Open Math from this checkout and stage it for
# sideloading.
#
# Unlike install.sh (which downloads the latest release), this script always
# builds from the local working tree, making it suitable for development and
# testing local changes.
#
# Usage:
#   ./scripts/install-local.sh [--android | --ios | --all]
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="$REPO_ROOT/packages/apps/mobile/tauri"

MODE="android"
case "${1:-}" in
    --android) MODE="android" ;;
    --ios)     MODE="ios" ;;
    --all)     MODE="all" ;;
    "" ) ;;
    *) echo "usage: $0 [--android | --ios | --all]" >&2; exit 2 ;;
esac

want_android() { [ "$MODE" = "all" ] || [ "$MODE" = "android" ]; }
want_ios()     { [ "$MODE" = "all" ] || [ "$MODE" = "ios" ]; }

# ---------- shared prerequisites ----------
ensure_deps() {
    if ! command -v pnpm >/dev/null 2>&1; then
        echo "error: pnpm not found" >&2
        exit 1
    fi
    if [ ! -d "$REPO_ROOT/node_modules" ]; then
        echo "Installing workspace dependencies..."
        (cd "$REPO_ROOT" && pnpm install)
    fi
}

# ---------- android ----------
build_android() {
    ensure_deps
    if ! command -v cargo >/dev/null 2>&1; then
        echo "error: cargo not found; install the Rust toolchain from https://rustup.rs" >&2
        return 1
    fi

    cd "$APP_DIR"
    if [ ! -d src-tauri/gen/android ]; then
        echo "Initializing the Android project..."
        pnpm run tauri:android:init
    fi

    echo "Building the Android APK (this may take a while)..."
    pnpm run tauri:android:build

    local apk
    apk="$(find src-tauri/gen/android/app/build/outputs/apk -name '*.apk' 2>/dev/null | head -n 1)"
    if [ -z "$apk" ]; then
        echo "error: build finished but no APK was produced" >&2
        return 1
    fi

    local dest="$HOME/Downloads/open-math-android.apk"
    mkdir -p "$HOME/Downloads"
    cp "$apk" "$dest"
    echo "APK copied to ${dest}"
    if command -v adb >/dev/null 2>&1 && [ -n "$(adb devices 2>/dev/null | sed -n '2p')" ]; then
        echo "adb device detected — install with: adb install ${dest}"
    else
        echo "Sideload it onto your phone (adb install ${dest}, or copy + tap to install)."
    fi
}

# ---------- ios ----------
build_ios() {
    ensure_deps
    if [ "$(uname -s)" != "Darwin" ]; then
        echo "error: iOS builds require macOS with Xcode" >&2
        return 1
    fi

    cd "$APP_DIR"
    if [ ! -d src-tauri/gen/apple ]; then
        echo "Initializing the iOS project..."
        pnpm run tauri:ios:init
    fi

    echo "Building the iOS archive (this may take a while)..."
    pnpm run tauri:ios:build

    local dest="$HOME/Downloads"
    mkdir -p "$dest"
    echo "iOS build finished. The archive is unsigned — open the project in"
    echo "Xcode (src-tauri/gen/apple) to sign and export an .ipa for your device."
}

rc=0
want_android && build_android || rc=1
want_ios     && build_ios     || rc=1
exit $rc
