import { getCostLevel, HIGH_FROM, LEVEL_LABELS } from '../costMood.js';
import { useCurrency } from '../CurrencyContext.jsx';
import { formatElapsed } from '../format.js';

const RADIUS = 26;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// A soft ring and dot beside the live cost. The ring fills toward the high-cost
// mark, and the dot pulses faster when money burns faster. All values come from
// the running cost already on the page.
export default function LiveCostPulse({ cost, perMinute, elapsedMs }) {
  const { format } = useCurrency();
  const level = getCostLevel(cost);
  const progress = Math.max(0, Math.min(1, cost / HIGH_FROM));
  // A quick burn makes a quick pulse. 0.75 s is the fastest, 2.6 s the slowest.
  const pulseSeconds = Math.max(0.75, Math.min(2.6, 2.6 - perMinute / 60));
  const percent = Math.round(progress * 100);
  const label = `${LEVEL_LABELS[level]}. Burning ${format(perMinute)} per minute. ${percent}% of the ${format(HIGH_FROM)} high-cost mark.`;

  return (
    <span
      className={`live-pulse live-pulse-${level}`}
      style={{ '--pulse-speed': `${pulseSeconds}s` }}
      tabIndex={0}
      aria-label={label}
    >
      <svg className="live-pulse-ring" viewBox="0 0 64 64" aria-hidden="true">
        <circle className="live-pulse-track" cx="32" cy="32" r={RADIUS} />
        <circle
          className="live-pulse-fill"
          cx="32"
          cy="32"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
        />
      </svg>
      <span className="live-pulse-dot" aria-hidden="true" />
      <span className="live-pulse-tip" role="tooltip">
        <strong>{LEVEL_LABELS[level]} burn</strong>
        <span>{format(perMinute)} per minute</span>
        <span>{format(perMinute * 60)} per hour</span>
        <span>{formatElapsed(elapsedMs)} elapsed</span>
        <span>{percent}% toward {format(HIGH_FROM)}</span>
      </span>
    </span>
  );
}
