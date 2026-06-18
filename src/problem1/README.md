# Problem 1 — Three ways to sum to n (JavaScript)

Three distinct implementations of `sum_to_n(n)`, which returns the summation
`1 + 2 + ... + n`. See [index.js](index.js).

## Run

```bash
node src/problem1/index.js
```

This prints the result of each implementation across a set of sample inputs
(`0, 1, 5, 100, -5`) so the outputs can be compared at a glance.

## The three approaches

| Implementation | Technique | Time | Space |
|----------------|-----------|------|-------|
| `sum_to_n_a` | Closed-form (Gauss) formula | **O(1)** | **O(1)** |
| `sum_to_n_b` | Iterative accumulation | O(\|n\|) | O(1) |
| `sum_to_n_c` | Functional (`Array.from` + `reduce`) | O(\|n\|) | O(\|n\|) |

`sum_to_n_a` is the one to prefer in production — constant time and space. The
other two are included to demonstrate distinct, idiomatic styles (an imperative
loop and a declarative pipeline) and their cost trade-offs.

## Assumptions

- Per the prompt, the result is assumed to stay below `Number.MAX_SAFE_INTEGER`.
- **Negative inputs** are handled consistently across all three: the result
  mirrors the definition into the negative range, e.g.
  `sum_to_n(-5) === -1 + -2 + -3 + -4 + -5 === -15`. The closed-form version is
  made sign-aware so it agrees with the iterative and functional versions.
