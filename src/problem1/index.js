// Three implementations of sum_to_n(n) === 1 + 2 + ... + n.
// Negative n mirrors the definition: sum_to_n(-5) === -1 + -2 + ... + -5 === -15.

// Closed-form (Gauss). O(1) time and space. Sign-aware so negatives match the
// loop/reduce versions below.
var sum_to_n_a = function (n) {
  const m = Math.abs(n);
  return (Math.sign(n) * (m * (m + 1))) / 2;
};

// Iterative. O(|n|) time, O(1) space.
var sum_to_n_b = function (n) {
  let sum = 0;
  if (n >= 0) {
    for (let i = 1; i <= n; i++) sum += i;
  } else {
    for (let i = -1; i >= n; i--) sum += i;
  }
  return sum;
};

// Functional. O(|n|) time and space (materialises an array); the least
// memory-efficient of the three, included to show a declarative style.
var sum_to_n_c = function (n) {
  const sign = Math.sign(n);
  return Array.from({ length: Math.abs(n) }, (_, i) => (i + 1) * sign).reduce(
    (acc, value) => acc + value,
    0
  );
};

if (typeof require !== 'undefined' && require.main === module) {
  const cases = [0, 1, 5, 100, -5];
  for (const fn of [sum_to_n_a, sum_to_n_b, sum_to_n_c]) {
    console.log(fn.name, cases.map(fn).join(', '));
  }
}

module.exports = { sum_to_n_a, sum_to_n_b, sum_to_n_c };
