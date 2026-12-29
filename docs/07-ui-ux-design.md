# 07 — UI/UX design

## Principles

- Mobile-first, portrait-only: one-handed use on a phone is the primary
  interaction mode; generated mobile projects are orientation-patched
- Bottom-tab navigation between five tools — thumb reach over screen density
- Large touch targets and immediate press feedback
- Monochrome black/white/gray surfaces, text, borders and primary actions
- Semantic green/yellow/blue/red only for success, warning, info and error
  states; no decorative accent colors in the mobile app

## Screens

- **Calculator** — large readout plus a grid keypad; desktop keyboard mirrors
  the keypad
- **Split Bill** — equal-split form or participant rows, settlement results and
  a copy action
- **Currency** — amount input, compact from/to selector row with central swap,
  conversion result and quick major-currency rows
- **Tax** — country selector, country-specific inputs, result cards and bracket
  tables with visible caveats
- **Inflation** — country/year/amount inputs, lazy-loaded data and a semantic
  health pill for the result classification

## Landing site

- Shared open.* landing structure: sticky navbar, concise hero, feature cards,
  download section, call-to-action and compact footer
- Monochrome `openmath-light`/`openmath-dark` daisyUI themes with a local theme
  toggle; light is the deterministic default
- Fully rounded pill actions, flat surfaces, thin neutral borders and no
  decorative color accents or gradients
- Motion is limited to small reveal animations

## Accessibility

- Real button/select/input semantics, visible labels and keyboard focus rings
- Bottom navigation exposes `aria-current`; tabs expose `aria-selected`
- Calculator output uses a polite live region
- Empty states explain missing input/data and provide a path back

## Non-goals

- No onboarding flow, accounts or settings synchronization
- No landscape-optimized tablet layout (portrait-first by design)
