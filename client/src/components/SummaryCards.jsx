import { motion } from 'framer-motion';
import { Clock3, PiggyBank, ReceiptText, Wallet } from 'lucide-react';
import { getCostLevel } from '../costMood.js';
import { useCurrency } from '../CurrencyContext.jsx';
import { formatHours } from '../format.js';
import CountUp from './CountUp.jsx';
import RetryMessage from './RetryMessage.jsx';

const CARDS = [
  {
    name: 'totalCost',
    label: 'Cost this week',
    unit: 'money',
    Icon: Wallet,
    tip: 'Total cost of finished meetings in this week.',
  },
  {
    name: 'averageCost',
    label: 'Average cost',
    unit: 'money',
    Icon: ReceiptText,
    tip: 'Total cost divided by the number of finished meetings.',
  },
  {
    name: 'totalHours',
    label: 'Hours spent',
    unit: 'hours',
    Icon: Clock3,
    tip: 'Time spent in finished meetings this week.',
  },
  {
    name: 'potentialSaving',
    label: 'Possible savings',
    unit: 'money',
    className: 'saving',
    Icon: PiggyBank,
    tip: 'Money that a written update could have saved.',
  },
];

const OTHER_TONES = { averageCost: 'card-amber', totalHours: 'card-sage', potentialSaving: 'card-sage' };

const CONTAINER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const ITEM = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 240, damping: 24 } },
};

function getStatus({ isLoading, data }) {
  if (isLoading) return 'Loading the numbers…';
  return data.meetingCount === 0 ? 'No finished meetings in this week.' : '';
}

function getTone(name, data) {
  if (name === 'totalCost') return `card-${getCostLevel(data?.totalCost)}`;
  return OTHER_TONES[name];
}

// `request` comes from useRequest. The cards stay in place while loading, so
// the page does not jump.
export default function SummaryCards({ request, onRetry }) {
  const { format } = useCurrency();
  const { data, error } = request;

  if (error) {
    return (
      <RetryMessage title="We could not load the numbers" error={error} onRetry={onRetry} />
    );
  }

  return (
    <>
      <motion.dl
        className="summary-cards"
        variants={CONTAINER}
        initial="hidden"
        animate="show"
      >
        {CARDS.map(({ name, label, unit, className = '', Icon, tip }) => {
          const formatter = unit === 'hours' ? formatHours : format;
          return (
          <motion.div
            key={name}
            className={`card summary-card ${getTone(name, data)}`}
            variants={ITEM}
            whileHover={{ y: -4 }}
          >
            <dt>
              <span className="card-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <span>{label}</span>
              <span
                className="info-dot"
                tabIndex={0}
                role="note"
                aria-label={tip}
                data-tip={tip}
              >
                i
              </span>
            </dt>
            <dd className={`big-number ${className}`}>
              {data ? <CountUp value={data[name]} format={formatter} /> : '…'}
            </dd>
          </motion.div>
          );
        })}
      </motion.dl>
      <p className="summary-status muted" role="status">
        {getStatus(request)}
      </p>
    </>
  );
}
