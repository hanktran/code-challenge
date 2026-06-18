# Problem 4 — Three ways to sum to n (TypeScript)

Three distinct implementations of `sum_to_n(n: number): number`, which returns
the summation `1 + 2 + ... + n`, each annotated with its complexity. See
[index.ts](index.ts).

## Run

```bash
cd src/problem4
npx tsx index.ts
```

This prints the result of each implementation across a set of sample inputs
(`0, 1, 5, 100, -5`). (`tsx` runs TypeScript directly; no build step needed.)

## The three approaches

| Implementation | Technique | Time | Space | Notes |
|----------------|-----------|------|-------|-------|
| `sum_to_n_a` | Closed-form (Gauss) formula | **O(1)** | **O(1)** | Preferred; constant time. |
| `sum_to_n_b` | Iterative accumulation | O(\|n\|) | O(1) | Clearest; allocation-free. |
| `sum_to_n_c` | Recursion | O(\|n\|) | O(\|n\|) | Illustrative; uses O(\|n\|) call stack and can overflow for very large \|n\|, since JS engines don't reliably perform tail-call optimisation. |

Full complexity reasoning is documented in JSDoc comments above each function in
[index.ts](index.ts).

## Assumptions

- Per the prompt, the result is assumed to stay below `Number.MAX_SAFE_INTEGER`.
- **Negative inputs** are handled consistently across all three (e.g.
  `sum_to_n(-5) === -15`); the closed-form version is sign-aware so it matches
  the iterative and recursive versions.

> Note: the prompt's starter code used `func` (not valid TS); these are
> implemented as proper `function` declarations.
