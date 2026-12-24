import { useRef } from 'react';
import { formatHours, formatMoney } from '../format.js';
import { useEntrance } from '../useEntrance.js';
import CountUp from './CountUp.jsx';
import RetryMessage from './RetryMessage.jsx';

const CARDS = [
  { name: 'totalCost', label: 'Cost this week', format: formatMoney },
  { name: 'averageCost', label: 'Average cost', format: formatMoney },
  { name: 'totalHours', label: 'Hours spent', format: formatHours },
  { name: 'potentialSaving', label: 'Possible savings', format: formatMoney, className: 'saving' },
];

function getStatus({ isLoading, data }) {
  if (isLoading) return 'Loading the numbers…';
  return data.meetingCount === 0 ? 'No finished meetings in this week.' : '';
}

// `request` comes from useRequest. The cards stay in place while loading, so
// the page does not jump.
export default function SummaryCards({ request, onRetry }) {
  const { data, error } = request;
  const cards = useRef(null);
  useEntrance(cards);

  if (error) {
    return (
      <RetryMessage title="We could not load the numbers" error={error} onRetry={onRetry} />
    );
  }

  return (
    <>
      <dl className="summary-cards" ref={cards}>
        {CARDS.map(({ name, label, format, className = '' }) => (
          <div key={name} className="card">
            <dt>{label}</dt>
            <dd className={`big-number ${className}`}>
              {data ? <CountUp value={data[name]} format={format} /> : '…'}
            </dd>
          </div>
        ))}
      </dl>
      <p className="summary-status muted" role="status">
        {getStatus(request)}
      </p>
    </>
  );
}
