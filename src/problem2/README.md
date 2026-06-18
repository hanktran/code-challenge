# Problem 2 — Fancy Form (Currency Swap)

A polished currency-swap form built with **Vite + React + TypeScript** and plain CSS
(no UI library). Users pick a "from" token and amount, pick a "to" token, and see the
converted amount computed live from real market prices.

## Run it

```bash
cd src/problem2
npm install
npm run dev
```

Then open the URL Vite prints (default http://localhost:5173).

Other scripts:

- `npm run build` — type-check (`tsc`) and produce a production build in `dist/`
- `npm run preview` — preview the production build

> No environment variables or API keys needed. Prices are fetched at runtime from a
> public endpoint; an internet connection is required for prices and token icons.

## Features

- **Live prices** fetched from `https://interview.switcheo.com/prices.json`.
  Tokens without a usable price are dropped; duplicate currencies are deduped keeping
  the **latest observation by date**.
- **Live conversion** — the receive amount and exchange rate update as you type
  (e.g. `1 ETH = 3200 USDC`). Division-by-zero is guarded.
- **Token selector modal** — searchable list with icon, symbol, and USD price.
  The token already used on the other side is flagged and disabled.
- **Swap-direction button** — flips the from/to tokens.
- **Validation with inline errors** — amount must be a positive number, must not
  exceed a mocked balance, and the two tokens must differ.
- **Simulated submission** — a ~1.5s "confirming" state with a spinner, then a
  success panel. Submit is disabled while loading or while the form is invalid.
- **Token icons** from the Switcheo `token-icons` repo, with an `onError` fallback
  that hides the broken image and shows a generated symbol badge.
- **Polished, responsive, accessible UI** — gradient card design, hover/focus states,
  keyboard-dismissable modal (Escape / backdrop), `aria-*` labels, `role="alert"` /
  `role="status"` live regions, and a visible focus ring for keyboard users.

## Project structure

```
src/problem2/
├── index.html              # Vite entry → /src/main.tsx
├── package.json            # scripts + deps (react, react-dom; vite/ts dev deps)
├── vite.config.ts
├── tsconfig.json / tsconfig.node.json
├── .gitignore
└── src/
    ├── main.tsx            # React root
    ├── App.tsx / App.css   # page shell + ambient background
    ├── index.css           # reset + base theme
    ├── types.ts            # PriceEntry, Token
    ├── hooks/
    │   └── useTokens.ts     # fetch + normalize (dedupe, drop unpriced, sort)
    ├── utils/
    │   └── format.ts        # amount/USD formatting + exchangeRate helper
    └── components/
        ├── SwapForm.tsx/.css      # the form: state, validation, submit
        ├── TokenSelector.tsx/.css # searchable modal
        └── TokenIcon.tsx/.css     # icon with fallback
```

## Design decisions & assumptions

- **Balance is mocked** (`MOCK_BALANCE` in `SwapForm.tsx`) at `12.5` units of the
  "from" token, since there's no wallet. The "Balance:" pill is a max-fill shortcut.
- **Decimal handling** — the receive amount and rate are formatted to **6 significant
  digits** (trailing zeros trimmed, thousands separators added) via `formatAmount`.
  The amount input only accepts digits and a single decimal point.
- **Exchange rate** = `fromPrice / toPrice` (both in USD). If the "to" price is
  missing or zero, the rate is treated as `0` and no receive amount is shown.
- **Dedup rule** — when a currency appears multiple times, the entry with the most
  recent `date` wins (string-date ties keep the later array entry).
- **Plain CSS** was chosen over a component library to keep `npm install` dependency
  free of surprises and the styling fully self-contained.
- **Skeleton files** (`script.js`, `style.css`) from the original prompt are unused
  and left as empty deprecation stubs; the app is driven entirely from `src/`.

## Accessibility notes

- Inputs have associated `<label>`s; the receive input is `readOnly` and labelled.
- Errors use `role="alert"`; the success state uses `role="status"`; the rate line is
  an `aria-live="polite"` region.
- The modal is `role="dialog" aria-modal="true"`, closes on Escape or backdrop click,
  and auto-focuses the search box.
