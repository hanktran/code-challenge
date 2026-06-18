import { useEffect, useState } from 'react';
import type { PriceEntry, Token } from '../types';

const PRICES_URL = 'https://interview.switcheo.com/prices.json';

interface UseTokensState {
  tokens: Token[];
  loading: boolean;
  error: string | null;
  /** Re-run the fetch (used by the "Retry" button). */
  refetch: () => void;
}

// Drops unpriced entries, dedupes each currency to its most recent price, and
// sorts alphabetically for a stable selector.
export function normalizeTokens(entries: PriceEntry[]): Token[] {
  const latest = new Map<string, Token>();

  for (const entry of entries) {
    if (!entry || typeof entry.currency !== 'string') continue;
    const price = Number(entry.price);
    if (!Number.isFinite(price) || price <= 0) continue;

    const symbol = entry.currency.trim();
    if (!symbol) continue;

    const existing = latest.get(symbol);
    if (!existing || new Date(entry.date).getTime() >= new Date(existing.date).getTime()) {
      latest.set(symbol, { symbol, price, date: entry.date });
    }
  }

  return Array.from(latest.values()).sort((a, b) => a.symbol.localeCompare(b.symbol));
}

export function useTokens(): UseTokensState {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(PRICES_URL, { signal: controller.signal });
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const data: PriceEntry[] = await res.json();
        if (cancelled) return;
        setTokens(normalizeTokens(data));
      } catch (err) {
        if (cancelled || (err instanceof DOMException && err.name === 'AbortError')) return;
        setError(err instanceof Error ? err.message : 'Failed to load prices');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [nonce]);

  return { tokens, loading, error, refetch: () => setNonce((n) => n + 1) };
}
