# Security policy

## Supported versions

The `master` branch and the rolling `latest` GitHub Release are supported.

## Reporting a vulnerability

Please do not open a public issue for security-sensitive reports. Contact the
maintainer through the private channels listed on <https://github.com/hieudoanm>
or open a private GitHub security advisory for this repository.

Include reproduction steps, affected platform/browser versions, whether the
issue affects local calculation data, Tauri mobile packaging or static hosting,
and any relevant logs with secrets removed.

## Local data and secrets

Open Math performs calculations locally in the browser or application webview.
Do not commit signing certificates, provisioning profiles, keystores, API keys
or other secrets.
