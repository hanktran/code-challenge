import { useEffect, useState } from 'react';
import './TokenIcon.css';

interface TokenIconProps {
  symbol: string;
  size?: number;
}

const iconUrl = (symbol: string) =>
  `https://raw.githubusercontent.com/Switcheo/token-icons/main/tokens/${symbol}.svg`;

/**
 * Renders a token's icon from the Switcheo token-icons repo.
 * If the image fails to load, we hide it and fall back to a generated
 * symbol badge so the UI never shows a broken-image glyph.
 */
export function TokenIcon({ symbol, size = 28 }: TokenIconProps) {
  const [broken, setBroken] = useState(false);

  // Reset the error state when the symbol changes (component reuse).
  useEffect(() => setBroken(false), [symbol]);

  const dimension = { width: size, height: size };

  if (broken) {
    return (
      <span
        className="token-icon token-icon--fallback"
        style={{ ...dimension, fontSize: Math.max(9, size * 0.36) }}
        aria-hidden="true"
      >
        {symbol.slice(0, 3)}
      </span>
    );
  }

  return (
    <img
      className="token-icon"
      src={iconUrl(symbol)}
      alt={`${symbol} icon`}
      style={dimension}
      loading="lazy"
      onError={() => setBroken(true)}
    />
  );
}
