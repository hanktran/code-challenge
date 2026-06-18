// Three implementations of sum_to_n(n) === 1 + 2 + ... + n, with complexity notes.
// Negative n mirrors the definition: sum_to_n(-5) === -15.

/**
 * Closed-form (Gauss). O(1) time, O(1) space — the option to prefer in production.
 * Sign-aware so negatives agree with the other two implementations.
 */
export function sum_to_n_a(n: number): number {
  const m = Math.abs(n);
  return (Math.sign(n) * (m * (m + 1))) / 2;
}

/**
 * Iterative. O(|n|) time, O(1) space. The clearest to read; allocation-free.
 */
export function sum_to_n_b(n: number): number {
  let sum = 0;
  if (n >= 0) {
    for (let i = 1; i <= n; i++) sum += i;
  } else {
    for (let i = -1; i >= n; i--) sum += i;
  }
  return sum;
}

/**
 * Recursion. O(|n|) time, O(|n|) space (one stack frame per term). Since JS
 * engines don't reliably apply tail-call optimisation, very large |n| can
 * overflow the stack — illustrative rather than production-ready.
 */
export function sum_to_n_c(n: number): number {
  if (n === 0) return 0;
  const step = n > 0 ? 1 : -1;
  return n + sum_to_n_c(n - step);
}

if (require.main === module) {
  const cases = [0, 1, 5, 100, -5];
  for (const fn of [sum_to_n_a, sum_to_n_b, sum_to_n_c]) {
    console.log(fn.name, cases.map(fn).join(', '));
  }
}
