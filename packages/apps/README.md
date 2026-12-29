# packages/apps — Open Math applications

Application shells for Open Math.

## Platforms

| Path                            | App                                                  | Status |
| ------------------------------- | ---------------------------------------------------- | ------ |
| [`mobile/tauri`](mobile/tauri/) | Mobile calculators for Android/iOS — Tauri 2 + React | active |

Future platforms slot in as sibling directories — `apps/mobile/…` or
`apps/desktop/<toolkit>/` — without moving calculation logic into the shells.

## Conventions

- Shared logic lives outside platform shell code where practical.
- Clients are thin shells over deterministic calculation modules.
- No telemetry or analytics in any client.
- Branding comes from the canonical sources in `assets/branding/`.
