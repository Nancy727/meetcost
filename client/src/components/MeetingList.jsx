import { Link } from 'react-router';
import { formatDuration, formatMeetingDate, formatMoney } from '../format.js';
import { RATINGS } from '../ratings.js';
import RetryMessage from './RetryMessage.jsx';

// A live meeting has no duration, cost or rating yet.
function MeetingItem({ meeting, onDelete }) {
  const isLive = meeting.status === 'live';
  const details = [meeting.department, formatMeetingDate(meeting.startedAt)];
  if (!isLive) details.push(formatDuration(meeting.durationMinutes));

  return (
    <li className="card meeting">
      <div>
        <h3>{meeting.title}</h3>
        <p className="muted">{details.join(' · ')}</p>
        {!isLive && (
          <div className="meeting-marks">
            <span className={`rating rating-${meeting.rating}`}>
              {RATINGS[meeting.rating].label} rating
            </span>
            {meeting.asyncFriendly && <span className="async-mark">Could be an update</span>}
          </div>
        )}
      </div>

      <div className="meeting-side">
        {isLive ? (
          <span className="live-mark">Live now</span>
        ) : (
          <p className="big-number">
            <span className="visually-hidden">Cost: </span>
            {formatMoney(meeting.totalCost)}
          </p>
        )}
        <div className="button-row">
          {isLive && (
            <Link to={`/live/${meeting._id}`} className="button">
              Open live meeting<span className="visually-hidden">: {meeting.title}</span>
            </Link>
          )}
          <button
            type="button"
            className="button button-delete"
            onClick={() => onDelete(meeting)}
          >
            Delete<span className="visually-hidden">: {meeting.title}</span>
          </button>
        </div>
      </div>
    </li>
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
      <p className="card" role="status">
        Loading meetings…
      </p>
    );
  }
  if (meetings.length === 0) {
    return (
      <p className="card" role="status">
        {department
          ? `No meetings in ${department} yet.`
          : 'No meetings yet. Your wallet is safe.'}
      </p>
    );
  }

  return (
    <ul className="meeting-list">
      {meetings.map((meeting) => (
        <MeetingItem key={meeting._id} meeting={meeting} onDelete={onDelete} />
      ))}
    </ul>
  );
}
