import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { getMeeting } from '../api.js';
import EndMeetingForm from '../components/EndMeetingForm.jsx';
import MeetingResult from '../components/MeetingResult.jsx';
import PennyStage from '../components/PennyStage.jsx';
import { formatElapsed, formatMoney, formatPeople } from '../format.js';
import { getElapsedMs, getPerMinute, getRunningCost, isOverLimit } from '../liveMeeting.js';

// Takes the focus when it appears, so the keyboard and screen reader follow.
function PageHeading({ children }) {
  const heading = useRef(null);

  useEffect(() => {
    heading.current.focus();
  }, []);

  return (
    <h1 ref={heading} tabIndex={-1}>
      {children}
    </h1>
  );
}

function LoadError({ error, onRetry }) {
  // 400 means the ID in the address is malformed, so no meeting can have it.
  if (error.status === 400 || error.status === 404) {
    return (
      <section className="card">
        <PageHeading>We could not find this meeting</PageHeading>
        <p>
          It may have been deleted, or the link may be wrong.{' '}
          <Link to="/new">Start a new meeting</Link>
        </p>
      </section>
    );
  }

  return (
    <section className="card">
      <PageHeading>We could not load this meeting</PageHeading>
      <p>{error.message}</p>
      <button type="button" className="button button-primary" onClick={onRetry}>
        Try again
      </button>
    </section>
  );
}

function LiveMeeting({ id }) {
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(Date.now);
  const [wasAlreadyEnded, setWasAlreadyEnded] = useState(false);
  const isLive = meeting?.status === 'live';

  useEffect(() => {
    let isCurrent = true;
    getMeeting(id).then(
      (loaded) => {
        if (!isCurrent) return;
        setNow(Date.now());
        setMeeting(loaded);
      },
      (failure) => {
        if (isCurrent) setError(failure);
      }
    );
    return () => {
      isCurrent = false;
    };
  }, [id, attempt]);

  // Only reads the clock. Nothing is sent to the server while ticking.
  useEffect(() => {
    if (!isLive) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isLive]);

  function showResult(endedMeeting, alreadyEnded) {
    setWasAlreadyEnded(alreadyEnded);
    setMeeting(endedMeeting);
  }

  function retry() {
    setError(null);
    setAttempt((count) => count + 1);
  }

  if (error) return <LoadError error={error} onRetry={retry} />;
  if (!meeting) {
    return (
      <p className="card" role="status">
        Loading the meeting…
      </p>
    );
  }

  const elapsedMs = getElapsedMs(meeting.startedAt, now);
  const perMinute = getPerMinute(meeting.attendees);
  const cost = isLive ? getRunningCost(perMinute, elapsedMs) : meeting.totalCost;

  return (
    <div className="live-layout">
      <title>{`${meeting.title} · MeetCost`}</title>
      {isLive ? (
        <section className="card live-details">
          <PageHeading>{meeting.title}</PageHeading>
          <p className="muted">
            {meeting.department} · {formatPeople(meeting.attendees)}
          </p>

          <dl className="live-figures">
            <div>
              <dt>Cost so far</dt>
              <dd className="live-cost">{formatMoney(cost)}</dd>
            </div>
            <div>
              <dt>Elapsed time</dt>
              <dd className="big-number">{formatElapsed(elapsedMs)}</dd>
            </div>
          </dl>
          <p className="hint">
            {formatMoney(perMinute)} per minute. The final cost is worked out when the meeting ends.
          </p>

          <EndMeetingForm
            meetingId={id}
            isOverLimit={isOverLimit(elapsedMs)}
            onEnded={showResult}
          />
        </section>
      ) : (
        <div>
          {wasAlreadyEnded && (
            <p className="notice" role="alert">
              This meeting had already ended. Notes sent this time were not saved.
            </p>
          )}
          <MeetingResult
            meeting={meeting}
            heading="Meeting ended"
            nextLabel="New meeting"
            onNext={() => navigate('/new')}
          />
        </div>
      )}

      {/* Stays here when the meeting ends, so the scene can react to it. */}
      <PennyStage
        cost={cost}
        perMinute={perMinute}
        status={meeting.status}
        rating={meeting.rating}
      />
    </div>
  );
}

// The key starts afresh when the address changes to another meeting.
export default function LivePage() {
  const { id } = useParams();
  return <LiveMeeting key={id} id={id} />;
}
