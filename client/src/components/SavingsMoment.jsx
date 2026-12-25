import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useCurrency } from '../CurrencyContext.jsx';
import { useSound } from '../SoundContext.jsx';

// A warm gold shimmer and badge when a finished meeting saved money.
export default function SavingsMoment({ meeting }) {
  const { format } = useCurrency();
  const { playChime } = useSound();
  const saved = meeting?.potentialSaving ?? 0;
  const played = useRef(false);

  useEffect(() => {
    if (saved > 0 && !played.current) {
      played.current = true;
      playChime();
    }
  }, [saved, playChime]);

  if (!(saved > 0)) return null;

  return (
    <motion.div
      className="savings-moment"
      role="status"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 240, damping: 22 }}
    >
      <span className="savings-burst" aria-hidden="true">
        {Array.from({ length: 10 }, (_, index) => (
          <i key={index} style={{ '--i': index }} />
        ))}
      </span>
      <p className="savings-badge">
        <Sparkles size={17} aria-hidden="true" />
        Saved {format(saved)} by wrapping up early!
      </p>
    </motion.div>
  );
}
