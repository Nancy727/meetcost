import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { ArrowUpRight, Coffee, Trash2 } from 'lucide-react';
import { getCostLevel } from '../costMood.js';
import { useCurrency } from '../CurrencyContext.jsx';
import { formatDuration, formatMeetingDate } from '../format.js';
import { RATINGS } from '../ratings.js';
import EmptyState from './EmptyState.jsx';
import RetryMessage from './RetryMessage.jsx';

const LIST = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

const ITEM = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 250, damping: 24 } },
};

// A live meeting has no duration, cost or rating yet.
function MeetingItem({ meeting, onDelete }) {
  const { format } = useCurrency();
  const isLive = meeting.status === 'live';
  const details = [meeting.department, formatMeetingDate(meeting.startedAt)];
  if (!isLive) details.push(formatDuration(meeting.durationMinutes));
  const costLevel = isLive ? 'live' : getCostLevel(meeting.totalCost);

  return (
    <motion.li className={`card meeting meeting-${costLevel}`} variants={ITEM} whileHover={{ y: -3 }}>
      <div className="meeting-main">
        <h3>{meeting.title}</h3>
        <p className="muted">{details.join(' · ')}</p>
        {!isLive && (
          <div className="meeting-marks">
            <span className={`rating rating-${meeting.rating}`}>
              {RATINGS[meeting.rating].label} rating
            </span>
            {meeting.asyncFriendly && (
              <span className="async-mark">Could be an update</span>
            )}
          </div>
        )}
      </div>

      <div className="meeting-side">
        {isLive ? (
          <span className="live-mark">
            <span className="live-dot" aria-hidden="true" />
            Live now
          </span>
        ) : (
          <p className="big-number meeting-cost">
            <span className="visually-hidden">Cost: </span>
            {format(meeting.totalCost)}
          </p>
        )}
        <div className="button-row">
          {isLive && (
            <Link to={`/live/${meeting._id}`} className="button button-soft">
              Open live meeting<span className="visually-hidden">: {meeting.title}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          )}
          <button
            type="button"
            className="button button-delete"
            onClick={() => onDelete(meeting)}
          >
            <Trash2 size={15} aria-hidden="true" />
            Delete<span className="visually-hidden">: {meeting.title}</span>
          </button>
        </div>
      </div>
    </motion.li>
  );
}

// `request` comes from useRequest. The server sends the newest meeting first.
// onDelete(meeting) runs when a Delete button is pressed.
export default function MeetingList({ request, department, onRetry, onDelete }) {
  const { isLoading, data: meetings, error } = request;

  if (error) {
    return (
      <RetryMessage title="We could not load the meetings" error={error} onRetry={onRetry} />
    );
  }
  if (isLoading) {
    return (
      <div className="meeting-list meeting-list-loading" role="status" aria-live="polite">
        <span className="visually-hidden">Loading meetings…</span>
        {[0, 1, 2].map((key) => (
          <div key={key} className="card meeting skeleton-card" aria-hidden="true">
            <div>
              <span className="skeleton skeleton-title" />
              <span className="skeleton skeleton-line" />
              <span className="skeleton skeleton-line short" />
            </div>
            <div className="skeleton-side">
              <span className="skeleton skeleton-amount" />
              <span className="skeleton skeleton-button" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (meetings.length === 0) {
    return (
      <EmptyState
        icon={Coffee}
        title={
          department
            ? `No meetings in ${department} yet.`
            : 'No meetings yet. Your wallet is safe.'
        }
        text="Start a live meeting or log a past one. Cost Buddy will keep watch on the cost."
        action={
          <Link to="/new" className="button button-primary">
            Start a meeting
          </Link>
        }
      />
    );
  }

  return (
    <motion.ul className="meeting-list" variants={LIST} initial="hidden" animate="show">
      {meetings.map((meeting) => (
        <MeetingItem key={meeting._id} meeting={meeting} onDelete={onDelete} />
      ))}
    </motion.ul>
  );
}
