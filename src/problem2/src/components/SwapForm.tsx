import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { Token } from '../types';
import { useTokens } from '../hooks/useTokens';
import { exchangeRate, formatAmount } from '../utils/format';
import { TokenIcon } from './TokenIcon';
import { TokenSelector } from './TokenSelector';
import './SwapForm.css';

// Stands in for a real wallet balance, which we don't have here.
const MOCK_BALANCE = 12.5;

type Side = 'from' | 'to';
type Status = 'idle' | 'submitting' | 'success';

export function SwapForm() {
  const { tokens, loading, error, refetch } = useTokens();

  const [fromToken, setFromToken] = useState<Token | null>(null);
  const [toToken, setToToken] = useState<Token | null>(null);
  const [amount, setAmount] = useState('');
  const [selectorSide, setSelectorSide] = useState<Side | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [touched, setTouched] = useState(false);

  // Default to ETH -> USDC once the token list loads.
  useEffect(() => {
    if (tokens.length === 0) return;
    setFromToken((prev) => prev ?? tokens.find((t) => t.symbol === 'ETH') ?? tokens[0]);
    setToToken(
      (prev) =>
        prev ?? tokens.find((t) => t.symbol === 'USDC') ?? tokens[1] ?? tokens[0],
    );
  }, [tokens]);

  const numericAmount = Number(amount);
  const rate = useMemo(
    () => (fromToken && toToken ? exchangeRate(fromToken.price, toToken.price) : 0),
    [fromToken, toToken],
  );

  const receiveAmount = useMemo(() => {
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || rate <= 0) return 0;
    return numericAmount * rate;
  }, [numericAmount, rate]);

  const validationError = useMemo<string | null>(() => {
    if (!fromToken || !toToken) return 'Select tokens to swap.';
    if (fromToken.symbol === toToken.symbol) return 'Choose two different tokens.';
    if (amount.trim() === '') return 'Enter an amount.';
    if (!Number.isFinite(numericAmount) || numericAmount <= 0)
      return 'Amount must be a positive number.';
    if (numericAmount > MOCK_BALANCE)
      return `Insufficient balance. You have ${MOCK_BALANCE} ${fromToken.symbol}.`;
    return null;
  }, [fromToken, toToken, amount, numericAmount]);

  const isValid = validationError === null;
  const showError = touched && validationError && status !== 'success';

  const handleSelect = (token: Token) => {
    if (selectorSide === 'from') {
      // Picking the token already on the other side just flips the pair.
      if (toToken && token.symbol === toToken.symbol) setToToken(fromToken);
      setFromToken(token);
    } else if (selectorSide === 'to') {
      if (fromToken && token.symbol === fromToken.symbol) setFromToken(toToken);
      setToToken(token);
    }
    setSelectorSide(null);
    setStatus('idle');
  };

  const handleSwapDirection = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setStatus('idle');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid || status === 'submitting') return;

    setStatus('submitting');
    // Simulate a backend confirmation call.
    window.setTimeout(() => {
      setStatus('success');
    }, 1500);
  };

  const resetAfterSuccess = () => {
    setStatus('idle');
    setAmount('');
    setTouched(false);
  };

  if (loading) {
    return (
      <section className="swap-card swap-card--center">
        <div className="spinner spinner--lg" aria-hidden="true" />
        <p className="swap-muted">Loading live prices…</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="swap-card swap-card--center">
        <p className="swap-error-block">Couldn’t load prices: {error}</p>
        <button type="button" className="btn-secondary" onClick={refetch}>
          Retry
        </button>
      </section>
    );
  }

  return (
    <section className="swap-card" aria-label="Currency swap">
      <header className="swap-head">
        <h1 className="swap-title">Swap</h1>
        <p className="swap-subtitle">Trade tokens at live market prices.</p>
      </header>

      <form onSubmit={handleSubmit} noValidate>
        {/* From panel */}
        <div className="panel">
          <div className="panel-row">
            <label htmlFor="from-amount" className="panel-label">
              You pay
            </label>
            {fromToken && (
              <button
                type="button"
                className="balance-pill"
                onClick={() => {
                  setAmount(String(MOCK_BALANCE));
                  setTouched(true);
                }}
                title="Use max balance"
              >
                Balance: {MOCK_BALANCE} {fromToken.symbol}
              </button>
            )}
          </div>
          <div className="panel-input-row">
            <input
              id="from-amount"
              className="amount-input"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.0"
              value={amount}
              onChange={(e) => {
                // Allow only numbers and a single decimal point.
                const next = e.target.value;
                if (next === '' || /^\d*\.?\d*$/.test(next)) {
                  setAmount(next);
                  setStatus('idle');
                }
              }}
              onBlur={() => setTouched(true)}
              aria-invalid={Boolean(showError)}
            />
            <TokenButton token={fromToken} onClick={() => setSelectorSide('from')} />
          </div>
        </div>

        {/* Swap direction */}
        <div className="swap-divider">
          <button
            type="button"
            className="swap-direction-btn"
            onClick={handleSwapDirection}
            aria-label="Swap direction"
            title="Swap direction"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M7.5 3 4 6.5 5.4 7.9 6.5 6.8V14h2V6.8l1.1 1.1L11 6.5zM16.5 21 20 17.5l-1.4-1.4-1.1 1.1V10h-2v7.2l-1.1-1.1L13 17.5z"
              />
            </svg>
          </button>
        </div>

        {/* To panel */}
        <div className="panel">
          <div className="panel-row">
            <label htmlFor="to-amount" className="panel-label">
              You receive
            </label>
          </div>
          <div className="panel-input-row">
            <input
              id="to-amount"
              className="amount-input amount-input--readonly"
              value={receiveAmount > 0 ? formatAmount(receiveAmount) : ''}
              placeholder="0.0"
              readOnly
              tabIndex={-1}
              aria-label="Amount to receive"
            />
            <TokenButton token={toToken} onClick={() => setSelectorSide('to')} />
          </div>
        </div>

        {/* Rate line */}
        {fromToken && toToken && rate > 0 && fromToken.symbol !== toToken.symbol && (
          <p className="rate-line" aria-live="polite">
            1 {fromToken.symbol} = {formatAmount(rate)} {toToken.symbol}
          </p>
        )}

        {/* Inline validation */}
        {showError && (
          <p className="swap-error" role="alert">
            {validationError}
          </p>
        )}

        {/* Submit / success */}
        {status === 'success' ? (
          <div className="success-box" role="status">
            <span className="success-check" aria-hidden="true">✓</span>
            <div>
              <strong>Swap confirmed!</strong>
              <p>
                You swapped {formatAmount(numericAmount)} {fromToken?.symbol} for{' '}
                {formatAmount(receiveAmount)} {toToken?.symbol}.
              </p>
            </div>
            <button type="button" className="btn-secondary" onClick={resetAfterSuccess}>
              New swap
            </button>
          </div>
        ) : (
          <button
            type="submit"
            className="btn-primary"
            disabled={status === 'submitting' || !isValid}
          >
            {status === 'submitting' ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Confirming…
              </>
            ) : (
              'Confirm Swap'
            )}
          </button>
        )}
      </form>

      <TokenSelector
        open={selectorSide !== null}
        tokens={tokens}
        disabledSymbol={selectorSide === 'from' ? toToken?.symbol : fromToken?.symbol}
        onSelect={handleSelect}
        onClose={() => setSelectorSide(null)}
      />
    </section>
  );
}

/** The pill button that opens the token selector. */
function TokenButton({ token, onClick }: { token: Token | null; onClick: () => void }) {
  return (
    <button type="button" className="token-button" onClick={onClick}>
      {token ? (
        <>
          <TokenIcon symbol={token.symbol} size={24} />
          <span className="token-button-symbol">{token.symbol}</span>
        </>
      ) : (
        <span className="token-button-symbol">Select</span>
      )}
      <svg viewBox="0 0 24 24" className="token-button-caret" aria-hidden="true">
        <path fill="currentColor" d="M7 10l5 5 5-5z" />
      </svg>
    </button>
  );
}
