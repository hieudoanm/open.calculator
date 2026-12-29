#!/usr/bin/env bash
# Build Open Math mobile artifacts from this checkout. Android APKs are
# installed with adb when one authorized device is available unless
# --no-install is passed; iOS archives are staged for Xcode signing/export.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="$REPO_ROOT/packages/apps/mobile/tauri"
APK_SOURCE="$APP_DIR/src-tauri/gen/android/app/build/outputs/apk/universal/debug/app-universal-debug.apk"
ANDROID_ASSET="open-math-android.apk"
IOS_ASSET="open-math-ios.xcarchive.zip"
PACKAGE_NAME="com.hieudoan.openmath"
DOWNLOAD_DIR="${DOWNLOAD_DIR:-$HOME/Downloads}"
MODE="android"
DEVICE_SERIAL="${ANDROID_SERIAL:-}"
BUILD_ARTIFACTS=1
LAUNCH_APP=0
CLEAN_INSTALL=0
NO_INSTALL=0

usage() {
  cat <<'USAGE'
Usage: scripts/install-local.sh [--android | --ios | --all] [options]

Build Open Math from the local working tree. Android is the default mode. If
exactly one authorized Android device is connected, the APK is installed with
adb unless --no-install is used; otherwise it is copied to DOWNLOAD_DIR
(default ~/Downloads). iOS builds produce an unsigned xcarchive zip for Xcode
signing/export.

Modes:
  --android         Build/copy/install the Android APK (default)
  --ios             Build/copy the unsigned iOS xcarchive zip
  --all             Build both artifacts

Options:
  --device SERIAL   Install Android to a specific device (or ANDROID_SERIAL)
  --no-build        Use the existing local Android APK/build output
  --no-install      Build/copy Android only; do not use adb
  --launch          Launch Open Math after Android installation
  --clean           Uninstall the existing app first (removes app data)
  -h, --help        Show this help

Environment:
  DOWNLOAD_DIR      Fallback artifact destination directory (default: ~/Downloads)
  ANDROID_SERIAL    Default Android device serial
USAGE
}

log() { printf '[install-local] %s\n' "$*"; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

while [[ $# -gt 0 ]]; do
  case "$1" in
    --android) MODE="android" ;;
    --ios) MODE="ios" ;;
    --all) MODE="all" ;;
    --device)
      shift
      [[ $# -gt 0 ]] || die "--device requires a serial"
      DEVICE_SERIAL="$1"
      ;;
    --device=*) DEVICE_SERIAL="${1#--device=}" ;;
    --no-build) BUILD_ARTIFACTS=0 ;;
    --no-install) NO_INSTALL=1 ;;
    --launch) LAUNCH_APP=1 ;;
    --clean) CLEAN_INSTALL=1 ;;
    -h | --help)
      usage
      exit 0
      ;;
    *)
      usage >&2
      die "unknown option: $1"
      ;;
  esac
  shift
done

want_android() { [[ "$MODE" == "all" || "$MODE" == "android" ]]; }
want_ios() { [[ "$MODE" == "all" || "$MODE" == "ios" ]]; }

mkdir -p "$DOWNLOAD_DIR"
DOWNLOAD_DIR="$(cd "$DOWNLOAD_DIR" && pwd)"

ensure_deps() {
  command -v pnpm >/dev/null 2>&1 || die "pnpm is required"
  if [[ ! -d "$REPO_ROOT/node_modules" ]]; then
    log "installing workspace dependencies"
    (cd "$REPO_ROOT" && pnpm install --frozen-lockfile)
  fi
}

find_adb() {
  if command -v adb >/dev/null 2>&1; then
    command -v adb
    return 0
  fi
  local candidates=()
  [[ -n "${ANDROID_HOME:-}" ]] && candidates+=("$ANDROID_HOME/platform-tools/adb")
  [[ -n "${ANDROID_SDK_ROOT:-}" ]] && candidates+=("$ANDROID_SDK_ROOT/platform-tools/adb")
  candidates+=("$HOME/Library/Android/sdk/platform-tools/adb")
  local candidate
  for candidate in "${candidates[@]}"; do
    if [[ -x "$candidate" ]]; then
      printf '%s\n' "$candidate"
      return 0
    fi
  done
  return 1
}

build_android() {
  ensure_deps
  command -v cargo >/dev/null 2>&1 || die "cargo is required"
  if [[ ! -d "$APP_DIR/src-tauri/gen/android" ]]; then
    log "initializing the Android project"
    (cd "$APP_DIR" && pnpm run tauri:android:init)
  fi
  log "building the local debug Android APK"
  (cd "$APP_DIR" && pnpm exec tauri android build --ci --debug --apk --target aarch64)
}

build_ios() {
  ensure_deps
  [[ "$(uname -s)" == "Darwin" ]] || die "iOS builds require macOS with Xcode"
  if [[ ! -d "$APP_DIR/src-tauri/gen/apple" ]]; then
    log "initializing the iOS project"
    (cd "$APP_DIR" && pnpm run tauri:ios:init)
  fi
  log "building the unsigned iOS archive"
  (cd "$APP_DIR" && pnpm exec tauri ios build --ci --debug --no-sign --archive-only)
}

package_installed() {
  local packages
  packages="$("$ADB" -s "$DEVICE_SERIAL" shell pm list packages "$1" 2>/dev/null | tr -d '\r')"
  grep -qx "package:$1" <<<"$packages"
}

select_device() {
  local devices_output authorized_count unauthorized_count offline_count
  devices_output="$("$ADB" devices)"
  authorized_count="$(printf '%s\n' "$devices_output" | awk 'NR > 1 && $2 == "device" { count++ } END { print count + 0 }')"
  unauthorized_count="$(printf '%s\n' "$devices_output" | awk 'NR > 1 && $2 == "unauthorized" { count++ } END { print count + 0 }')"
  offline_count="$(printf '%s\n' "$devices_output" | awk 'NR > 1 && $2 == "offline" { count++ } END { print count + 0 }')"
  log "devices: $authorized_count authorized, $unauthorized_count unauthorized, $offline_count offline"

  if [[ -n "$DEVICE_SERIAL" ]]; then
    local state
    state="$(printf '%s\n' "$devices_output" | awk -v serial="$DEVICE_SERIAL" '$1 == serial { print $2; exit }')"
    [[ -n "$state" ]] || die "device $DEVICE_SERIAL was not found"
    [[ "$state" == "device" ]] || die "device $DEVICE_SERIAL is $state; unlock/authorize it and retry"
    return 0
  fi

  if [[ "$authorized_count" -eq 1 ]]; then
    DEVICE_SERIAL="$(printf '%s\n' "$devices_output" | awk 'NR > 1 && $2 == "device" { print $1; exit }')"
    return 0
  fi
  if [[ "$authorized_count" -gt 1 ]]; then
    printf '%s\n' "$devices_output" >&2
    die "multiple devices are connected; rerun with --device SERIAL"
  fi
  if [[ "$unauthorized_count" -gt 0 ]]; then
    die "a device is connected but unauthorized; accept the USB debugging prompt"
  fi
  if [[ "$offline_count" -gt 0 ]]; then
    die "a device is connected but offline; reconnect it and retry"
  fi
  return 1
}

install_apk() {
  log "target device: $DEVICE_SERIAL"
  if [[ "$CLEAN_INSTALL" -eq 1 ]] && package_installed "$PACKAGE_NAME"; then
    log "uninstalling existing $PACKAGE_NAME (removes app data)"
    "$ADB" -s "$DEVICE_SERIAL" uninstall "$PACKAGE_NAME" >/dev/null
    "$ADB" -s "$DEVICE_SERIAL" install "$APK_SOURCE" >/dev/null
  else
    "$ADB" -s "$DEVICE_SERIAL" install -r "$APK_SOURCE" >/dev/null
  fi
  log "APK installed"

  if [[ "$LAUNCH_APP" -eq 1 ]]; then
    "$ADB" -s "$DEVICE_SERIAL" shell am start -n "$PACKAGE_NAME/.MainActivity" >/dev/null
    log "launch intent sent"
  fi
}

stage_android() {
  if [[ "$BUILD_ARTIFACTS" -eq 1 ]]; then
    build_android
  fi
  [[ -f "$APK_SOURCE" ]] || die "APK not found at $APK_SOURCE; run without --no-build"

  ADB=""
  if [[ "$NO_INSTALL" -eq 0 ]]; then
    ADB="$(find_adb 2>/dev/null || true)"
  fi

  if [[ "$NO_INSTALL" -eq 0 && -n "$ADB" ]] && select_device; then
    install_apk
  else
    mkdir -p "$DOWNLOAD_DIR"
    cp "$APK_SOURCE" "$DOWNLOAD_DIR/$ANDROID_ASSET"
    log "APK copied to $DOWNLOAD_DIR/$ANDROID_ASSET"
    log "sideload manually with: adb install $DOWNLOAD_DIR/$ANDROID_ASSET"
  fi
}

stage_ios() {
  if [[ "$BUILD_ARTIFACTS" -eq 1 ]]; then
    build_ios
  fi
  local archive
  archive="$(find "$APP_DIR/src-tauri/gen/apple/build" -maxdepth 1 -name '*.xcarchive' -print -quit 2>/dev/null || true)"
  [[ -n "$archive" ]] || die "xcarchive not found; run without --no-build or check the iOS build output"
  mkdir -p "$DOWNLOAD_DIR"
  (cd "$(dirname "$archive")" && zip -qry "$DOWNLOAD_DIR/$IOS_ASSET" "$(basename "$archive")")
  log "iOS archive copied to $DOWNLOAD_DIR/$IOS_ASSET"
  log "open it in Xcode Organizer and export a signed IPA for your device/team"
}

ADB=""
if want_android; then
  stage_android
fi
if want_ios; then
  stage_ios
fi
