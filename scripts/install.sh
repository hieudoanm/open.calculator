#!/usr/bin/env bash
# Download Open Math mobile artifacts from the latest GitHub release. Android
# APKs are installed with adb when one authorized device is available unless
# --download-only is passed; iOS archives are staged for Xcode signing/export.
set -euo pipefail

REPO="hieudoanm/open.calculator"
BASE_URL="https://github.com/${REPO}/releases/latest/download"
PACKAGE_NAME="com.hieudoan.openmath"
DOWNLOAD_DIR="${DOWNLOAD_DIR:-$HOME/Downloads}"
MODE="android"
DEVICE_SERIAL="${ANDROID_SERIAL:-}"
LAUNCH_APP=0
CLEAN_INSTALL=0
DOWNLOAD_ONLY=0

usage() {
  cat <<'USAGE'
Usage: scripts/install.sh [--android | --ios | --all] [options]

Download Open Math artifacts from the latest GitHub release. Android is the
default mode. APKs are saved to DOWNLOAD_DIR (default ~/Downloads); if exactly
one authorized Android device is connected, the APK is also installed with adb
unless --download-only is used. The iOS artifact is an unsigned xcarchive zip
and must be exported/signed through Xcode.

Modes:
  --android         Download the Android APK (default)
  --ios             Download the iOS xcarchive zip
  --all             Download both artifacts

Options:
  --device SERIAL   Install to a specific device (or set ANDROID_SERIAL)
  --download-only   Only save artifacts; do not use adb
  --launch          Launch Open Math after Android installation
  --clean           Uninstall the existing app first (removes app data)
  -h, --help        Show this help

Environment:
  DOWNLOAD_DIR      Download destination directory (default: ~/Downloads)
  ANDROID_SERIAL    Default Android device serial
USAGE
}

log() { printf '[install] %s\n' "$*"; }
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
    --download-only) DOWNLOAD_ONLY=1 ;;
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

command -v curl >/dev/null 2>&1 || die "curl is required"

mkdir -p "$DOWNLOAD_DIR"
DOWNLOAD_DIR="$(cd "$DOWNLOAD_DIR" && pwd)"

want_android() { [[ "$MODE" == "all" || "$MODE" == "android" ]]; }
want_ios() { [[ "$MODE" == "all" || "$MODE" == "ios" ]]; }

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

download_asset() {
  local asset="$1"
  local dest="$DOWNLOAD_DIR/$asset"
  mkdir -p "$DOWNLOAD_DIR"
  log "downloading $BASE_URL/$asset"
  curl -fsSL --connect-timeout 15 --retry 3 -o "$dest" "$BASE_URL/$asset" \
    || die "could not download $asset; no release artifact may exist yet — build locally with scripts/install-local.sh"
  [[ -s "$dest" ]] || die "downloaded $asset is empty"
  log "saved $dest"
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
  local apk="$1"
  log "target device: $DEVICE_SERIAL"
  if [[ "$CLEAN_INSTALL" -eq 1 ]] && package_installed "$PACKAGE_NAME"; then
    log "uninstalling existing $PACKAGE_NAME (removes app data)"
    "$ADB" -s "$DEVICE_SERIAL" uninstall "$PACKAGE_NAME" >/dev/null
    "$ADB" -s "$DEVICE_SERIAL" install "$apk" >/dev/null
  else
    "$ADB" -s "$DEVICE_SERIAL" install -r "$apk" >/dev/null
  fi
  log "APK installed"

  if [[ "$LAUNCH_APP" -eq 1 ]]; then
    "$ADB" -s "$DEVICE_SERIAL" shell am start -n "$PACKAGE_NAME/.MainActivity" >/dev/null
    log "launch intent sent"
  fi
}

install_android() {
  local asset="open-math-android.apk"
  download_asset "$asset"

  ADB=""
  if [[ "$DOWNLOAD_ONLY" -eq 0 ]]; then
    ADB="$(find_adb 2>/dev/null || true)"
  fi

  if [[ "$DOWNLOAD_ONLY" -eq 0 && -n "$ADB" ]] && select_device; then
    install_apk "$DOWNLOAD_DIR/$asset"
  else
    log "sideload manually with: adb install $DOWNLOAD_DIR/$asset"
  fi
}

install_ios() {
  local asset="open-math-ios.xcarchive.zip"
  download_asset "$asset"
  log "the xcarchive is unsigned and not directly installable"
  log "open it in Xcode Organizer and export a signed IPA for your device/team"
}

ADB=""
if want_android; then
  install_android
fi
if want_ios; then
  install_ios
fi
