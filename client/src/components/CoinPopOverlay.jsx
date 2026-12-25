import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Coins } from 'lucide-react';
import { onCoinPop } from '../coinEvents.js';
import { useSound } from '../SoundContext.jsx';
import BrightCoin3D from './BrightCoin3D.jsx';

const LABELS = {
  start: 'Meeting started!',
  save: 'Meeting saved!',
  milestone: 'Cost milestone!',
  flip: 'Coin flip!',
};

// A short coin moment at the top of the page, on any route.
export default function CoinPopOverlay() {
  const { playClink } = useSound();
  const [pop, setPop] = useState(null);
  const timer = useRef(null);
  const count = useRef(0);

  useEffect(
    () =>
      onCoinPop((kind) => {
        count.current += 1;
        setPop({ id: count.current, label: LABELS[kind] ?? LABELS.flip });
        playClink();
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setPop(null), 1500);
      }),
    [playClink]
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <AnimatePresence>
      {pop && (
        <motion.div
          key={pop.id}
          className="coin-pop"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -10, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        >
          <BrightCoin3D size={150} burstKey={pop.id} listen={false} interactive={false} />
          <span className="coin-pop-label">
            <Coins size={14} aria-hidden="true" />
            {pop.label}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
