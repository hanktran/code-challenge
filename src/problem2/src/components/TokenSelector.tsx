import { useEffect, useMemo, useRef, useState } from 'react';
import type { Token } from '../types';
import { TokenIcon } from './TokenIcon';
import { formatUsd } from '../utils/format';
import './TokenSelector.css';

interface TokenSelectorProps {
  open: boolean;
  tokens: Token[];
  /** Symbol of the token selected on the *other* side, to flag as unavailable. */
  disabledSymbol?: string;
  onSelect: (token: Token) => void;
  onClose: () => void;
}

export function TokenSelector({
  open,
  tokens,
  disabledSymbol,
  onSelect,
  onClose,
}: TokenSelectorProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus the search box and reset query whenever the modal opens.
  useEffect(() => {
    if (open) {
      setQuery('');
      // Defer so the element is mounted/visible before focusing.
      const id = window.setTimeout(() => inputRef.current?.focus(), 0);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tokens;
    return tokens.filter((t) => t.symbol.toLowerCase().includes(q));
  }, [tokens, query]);

  if (!open) return null;

  return (
    <div
      className="ts-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Select a token"
      onMouseDown={(e) => {
        // Close only when the click starts on the backdrop itself.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ts-modal">
        <header className="ts-header">
          <h2 className="ts-title">Select a token</h2>
          <button type="button" className="ts-close" aria-label="Close" onClick={onClose}>
            &times;
          </button>
        </header>

        <div className="ts-search">
          <svg viewBox="0 0 24 24" className="ts-search-icon" aria-hidden="true">
            <path
              fill="currentColor"
              d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z"
            />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="ts-search-input"
            placeholder="Search name or symbol"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search tokens"
          />
        </div>

        <ul className="ts-list">
          {filtered.length === 0 && <li className="ts-empty">No tokens match "{query}".</li>}
          {filtered.map((token) => {
            const disabled = token.symbol === disabledSymbol;
            return (
              <li key={token.symbol}>
                <button
                  type="button"
                  className="ts-item"
                  disabled={disabled}
                  onClick={() => onSelect(token)}
                >
                  <TokenIcon symbol={token.symbol} size={34} />
                  <span className="ts-item-symbol">{token.symbol}</span>
                  <span className="ts-item-price">{formatUsd(token.price)}</span>
                  {disabled && <span className="ts-item-tag">in use</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
