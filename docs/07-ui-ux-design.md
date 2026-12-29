# 07 — UI/UX design

## Principles

- Mobile-first, portrait-only: one-handed use on a phone is the primary
  interaction mode; generated mobile projects are orientation-patched
- Bottom-tab navigation between the tools — thumb reach over screen density
- Large touch targets for calculator keys; immediate visual feedback
- Light/dark themes via the shared design system tokens

## Screens

- **Calculator** — display readout plus a grid keypad; desktop keyboard
  mirrors the keypad
- **Split Bill** — total/people inputs for equal split; participant list
  with per-person paid amounts for settlement; transfer results as a
  readable list
- **Tax** — country selector, income input, bracket breakdown and net
  summary
- **Inflation** — country/year/amount inputs, converted result with the
  inflation factor

## Non-goals

- No onboarding flow, accounts or settings sync
- No landscape-optimized tablet layout (portrait-first by design)
