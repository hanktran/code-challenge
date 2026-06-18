/**
 * Format a number to a sensible precision for display.
 * Uses up to 6 significant digits, trims trailing zeros, and adds
 * thousands separators. Returns '' for non-finite input.
 */
export function formatAmount(value: number, sigDigits = 6): string {
  if (!Number.isFinite(value)) return '';
  if (value === 0) return '0';

  // toPrecision gives us significant-digit control; Number() trims trailing zeros.
  const trimmed = Number(value.toPrecision(sigDigits));
  return trimmed.toLocaleString('en-US', { maximumFractionDigits: 20 });
}

/** Format a USD price for the token list. */
export function formatUsd(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: value < 1 ? 6 : 2,
  });
}

/**
 * Exchange rate: how many units of `to` you get for 1 unit of `from`.
 * Guards against division by zero.
 */
export function exchangeRate(fromPrice: number, toPrice: number): number {
  if (!Number.isFinite(fromPrice) || !Number.isFinite(toPrice) || toPrice <= 0) {
    return 0;
  }
  return fromPrice / toPrice;
}
