# 02 — Features

## Calculator

- Basic arithmetic: add, subtract, multiply, divide
- Chained evaluation with immediate-execution semantics
- Decimal input, sign inversion, percent conversion and repeated equals
- Keyboard support for digits, operators, Enter, Backspace and Escape
- Non-finite arithmetic displays a clear `Error` state

## Split Bill

- Equal split with bill, tip, tax and party-size inputs
- Settlement mode tracks participant names, paid amounts and owed shares
- Auto-fill can distribute owed amounts equally
- Greedy settlement produces a practical minimal list of transfers
- Copyable plain-text summary for messaging apps

## Currency

- Fiat currency conversion with searchable named currency selectors
- One-tap source/destination swap
- Live VND-base rates from `open.er-api.com` when network access is available
- ECB-derived offline fallback snapshot when live rates are unavailable
- Unit rate and quick comparison against major currencies

## Income tax

- Country selector: Vietnam, United Kingdom, United States, Germany
- Progressive bracket computation with country-specific deductions and employee
  contributions where modeled
- Vietnam supports gross/net modes, dependents and insurance options
- Result rows and bracket tables identify important exclusions

## CPI inflation

- Country selector backed by the migrated CPI history dataset
- Convert an amount from one year to another within the same country
- Shows adjusted amount, cumulative rate, average annual rate and an
  informational health classification
- Missing or reversed ranges produce explicit empty states

## Shell and navigation

- Bottom-tab navigation between five tools with hash routing
- Portrait-first mobile layout; orientation enforced in generated projects
- Monochrome black/white/gray visual system; semantic colors only for status
