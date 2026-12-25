import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCurrency } from '../CurrencyContext.jsx';
import { getEquivalents } from '../equivalents.js';
import { useReducedMotion } from '../useReducedMotion.js';

// Smoothly cycles through friendly things the running cost could buy.
export default function EquivalentTicker({ cost, className = '' }) {
  const { currency } = useCurrency();
  const isReduced = useReducedMotion();
  // Round the amount, so the list does not change on every one-second tick.
  const bucket = Math.max(0, Math.floor((Number(cost) || 0) / 25) * 25);
  const items = useMemo(() => getEquivalents(bucket || cost, currency), [bucket, cost, currency]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (isReduced || items.length < 2) return undefined;
    const timer = setInterval(() => setIndex((current) => current + 1), 3200);
    return () => clearInterval(timer);
  }, [isReduced, items.length]);

  const shown = items[index % items.length];

  return (
    <p className={`equivalent-ticker ${className}`.trim()}>
      <span className="equivalent-ticker-label">Same as</span>
      <span className="equivalent-ticker-window" aria-live="off">
        {isReduced ? (
          <span key={shown} className="equivalent-ticker-item">
            {shown}
          </span>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={shown}
              className="equivalent-ticker-item"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.26, ease: 'easeOut' }}
            >
              {shown}
            </motion.span>
          </AnimatePresence>
        )}
      </span>
    </p>
  );
}
