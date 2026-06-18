/** Raw entry as returned by https://interview.switcheo.com/prices.json */
export interface PriceEntry {
  currency: string;
  date: string;
  price: number;
}

/** A normalized, swappable token (deduped, priced). */
export interface Token {
  /** Currency symbol, e.g. "ETH", "USDC". */
  symbol: string;
  /** USD price per unit (always > 0 for usable tokens). */
  price: number;
  /** ISO date string of the price observation kept. */
  date: string;
}
