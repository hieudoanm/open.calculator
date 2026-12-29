#!/usr/bin/env bash
#
# install.sh — Install Open Math from the latest GitHub release.
#
# Open Math is a mobile app: there is no CLI or desktop binary to install.
# This script downloads release artifacts for sideloading:
#
#   --android   download the Android APK (default)
#   --ios       download the iOS .xcarchive (requires Xcode to export/sign)
#   --all       download both
#
# Usage:
#   ./scripts/install.sh [--android | --ios | --all]
set -euo pipefail

REPO="hieudoanm/open.math"
BASE_URL="https://github.com/${REPO}/releases/latest/download"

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

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

# ---------- android ----------
install_android() {
    local dest="$HOME/Downloads/open-math-android.apk"
    mkdir -p "$HOME/Downloads"
    echo "Downloading open-math-android.apk..."
    if ! curl -fsSL "${BASE_URL}/open-math-android.apk" -o "$dest"; then
        echo "error: could not download ${BASE_URL}/open-math-android.apk" >&2
        echo "hint: no prebuilt release yet — build locally: ./scripts/install-local.sh --android" >&2
        return 1
    fi
    echo "APK saved to ${dest}"
    if command -v adb >/dev/null 2>&1 && [ -n "$(adb devices 2>/dev/null | sed -n '2p')" ]; then
        echo "adb device detected — install with: adb install ${dest}"
    else
        echo "Sideload it onto your phone (adb install ${dest}, or copy + tap to install)."
    fi
}

# ---------- ios ----------
install_ios() {
    local dest="$HOME/Downloads/open-math-ios.xcarchive.zip"
    mkdir -p "$HOME/Downloads"
    echo "Downloading open-math-ios.xcarchive.zip..."
    if ! curl -fsSL "${BASE_URL}/open-math-ios.xcarchive.zip" -o "$dest"; then
        echo "error: could not download ${BASE_URL}/open-math-ios.xcarchive.zip" >&2
        echo "hint: no prebuilt release yet — build locally: ./scripts/install-local.sh --ios" >&2
        return 1
    fi
    echo "Archive saved to ${dest}"
    echo "note: an .xcarchive is not directly installable — open it in Xcode's"
    echo "      Organizer and export a signed .ipa for your device or team."
}

rc=0
want_android && install_android || rc=1
want_ios     && install_ios     || rc=1
exit $rc
