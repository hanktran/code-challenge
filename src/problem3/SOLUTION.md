# Problem 3: Messy React — Review & Refactor

This document lists the computational inefficiencies and anti-patterns in the
original `WalletPage` component, explains why each is a problem and how to fix
it, then provides a refactored version.

## Issues found

### 1. `lhsPriority` is an undefined variable (runtime bug)
```ts
const balancePriority = getPriority(balance.blockchain);
if (lhsPriority > -99) {   // ❌ lhsPriority is never defined
```
The filter computes `balancePriority` but then tests `lhsPriority`, which does
not exist. This either throws a `ReferenceError` (in strict/module scope) or
references a stray global. **Fix:** test `balancePriority`.

### 2. Filter logic is inverted — it keeps the wrong balances
The intent of a wallet view is to show balances the user *has*. The code keeps a
balance only when `balance.amount <= 0`, i.e. it keeps empty/negative balances
and discards everything with a positive amount. **Fix:** keep balances with a
valid priority **and** a positive amount (`amount > 0`).

### 3. `useMemo` depends on `prices` but never uses it
```ts
}, [balances, prices]);
```
`sortedBalances` is derived only from `balances`. Listing `prices` in the
dependency array causes the expensive sort/filter to recompute every time prices
update (which, for a live price feed, can be frequently) for no benefit.
**Fix:** depend on `[balances]` only.

### 4. `WalletBalance` has no `blockchain` field, but the code reads it
The interface declares `currency` and `amount` only, yet `getPriority` is called
with `balance.blockchain`. This is a type hole (only compiles because of the
`any` below). **Fix:** add `blockchain` to the `WalletBalance` interface.

### 5. `getPriority(blockchain: any)` uses `any`
`any` defeats type checking and lets issue #4 slip through. **Fix:** use a
`Blockchain` union type (or `string`), and ideally drive priorities from a
lookup map instead of a `switch`.

### 6. The sort comparator is incomplete (returns `undefined` for equal items)
```ts
if (leftPriority > rightPriority) return -1;
else if (rightPriority > leftPriority) return 1;
// ❌ no return when equal -> returns undefined
```
A comparator must return a number for every path; returning `undefined` is
undefined behaviour for `Array.prototype.sort`. **Fix:** `return rightPriority - leftPriority;`.

### 7. `formattedBalances` is computed but never used; `rows` maps the wrong array
```ts
const formattedBalances = sortedBalances.map(...)   // computed, then ignored
const rows = sortedBalances.map((balance: FormattedWalletBalance, ...) => {
  ...
  formattedAmount={balance.formatted}   // ❌ sortedBalances items have no `formatted`
})
```
`rows` is built from `sortedBalances` (type `WalletBalance`) but casts items to
`FormattedWalletBalance` and reads `balance.formatted`, which doesn't exist on
those objects — so `formattedAmount` is always `undefined`. Meanwhile the
correctly-formatted `formattedBalances` array is thrown away. **Fix:** map over
`formattedBalances`.

### 8. Formatting / mapping not memoised
`formattedBalances` and `rows` are recomputed on every render even when nothing
relevant changed. **Fix:** wrap the derived data in `useMemo`. (`rows` contains
JSX, so memoising the *data* and mapping to JSX in render is the cleaner split,
but memoising the formatted data is the key win.)

### 9. `key={index}` for list items (React anti-pattern)
Using the array index as the React key breaks reconciliation when the list is
reordered (and this list *is* sorted) or items are inserted/removed, causing
incorrect DOM reuse and subtle UI bugs. **Fix:** use a stable unique key such as
`balance.currency` (or a composite of currency+blockchain).

### 10. `balance.amount.toFixed()` with no precision
`toFixed()` defaults to 0 decimals, silently rounding token amounts to whole
numbers — almost never what you want for currency. **Fix:** pass an explicit
precision, e.g. `toFixed(2)` (or a per-token precision).

### 11. No guard for missing prices / `NaN` USD values
```ts
const usdValue = prices[balance.currency] * balance.amount;
```
If `prices[currency]` is `undefined`, `usdValue` becomes `NaN` and renders as
"NaN". **Fix:** default the price to `0` (or skip/flag rows without a price).

### 12. `getPriority` redefined on every render
It's a pure function of its argument with no component dependencies, yet it's
re-created each render and even re-invoked inside both the filter and the sort
(twice per comparison). **Fix:** hoist it out of the component (module scope) and
precompute each balance's priority once before sorting.

### 13. Empty `Props` interface
```ts
interface Props extends BoxProps {}
```
Adds no value over using `BoxProps` directly. Minor, but it's noise. **Fix:**
use `BoxProps` (and `children` is destructured but never rendered — either
render it or drop it).

---

## Summary of fixes
- Fix the broken variable, inverted filter, and wrong source array (correctness).
- Drop `prices` from the sort's deps; memoise formatting (performance).
- Hoist `getPriority` to a priority map; precompute priority once (performance + clarity).
- Strong types instead of `any`; complete comparator; stable keys; safe formatting and price lookup (robustness).

See `WalletPage.tsx` for the refactored implementation.
