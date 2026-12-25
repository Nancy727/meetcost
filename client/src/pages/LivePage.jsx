import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Minimize2 } from 'lucide-react';
import { getMeeting } from '../api.js';
import BrightCoin3D from '../components/BrightCoin3D.jsx';
import CountUp from '../components/CountUp.jsx';
import CostBuddy3D from '../components/CostBuddy3D.jsx';
import EndMeetingForm from '../components/EndMeetingForm.jsx';
import EquivalentTicker from '../components/EquivalentTicker.jsx';
import LiveCostPulse from '../components/LiveCostPulse.jsx';
import MeetingResult from '../components/MeetingResult.jsx';
import PennyStage from '../components/PennyStage.jsx';
import { popCoin } from '../coinEvents.js';
import { getCostLevel, getMeetingLevel } from '../costMood.js';
import { useCurrency } from '../CurrencyContext.jsx';
import { formatElapsed, formatPeople } from '../format.js';
import { getElapsedMs, getPerMinute, getRunningCost, isOverLimit } from '../liveMeeting.js';
import { useSound } from '../SoundContext.jsx';
import { useUi } from '../UiContext.jsx';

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
  const { format } = useCurrency();
  const { playChime } = useSound();
  const { isZen, setIsZen } = useUi();
  const [meeting, setMeeting] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(Date.now);
  const [wasAlreadyEnded, setWasAlreadyEnded] = useState(false);
  const levelRef = useRef(null);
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

  // A coin pop and a chime when the running cost reaches a new level.
  useEffect(() => {
    if (!meeting || meeting.status !== 'live') return;
    const runningCost = getRunningCost(
      getPerMinute(meeting.attendees),
      getElapsedMs(meeting.startedAt, now)
    );
    const level = getCostLevel(runningCost);
    const previous = levelRef.current;
    levelRef.current = level;
    if (previous && previous !== level && level !== 'low') {
      popCoin('milestone');
      playChime();
    }
  }, [meeting, now, playChime]);

  function showResult(endedMeeting, alreadyEnded) {
    setWasAlreadyEnded(alreadyEnded);
    setMeeting(endedMeeting);
  }

  function retry() {
    setError(null);
    setAttempt((count) => count + 1);
  }

  function exitZen() {
    setIsZen(false);
  }

  if (error) return <LoadError error={error} onRetry={retry} />;
  if (!meeting) {
    return (
      <p className="card loading-card" role="status">
        Loading the meeting…
      </p>
    );
  }

  const elapsedMs = getElapsedMs(meeting.startedAt, now);
  const perMinute = getPerMinute(meeting.attendees);
  const cost = isLive ? getRunningCost(perMinute, elapsedMs) : meeting.totalCost;
  const buddyLevel = getMeetingLevel({
    cost,
    status: meeting.status,
    rating: meeting.rating,
  });

  // Zen mode for a live meeting: only the coin, the timer and the cost.
  if (isZen && isLive) {
    return (
      <section className="zen-live" aria-labelledby="zen-live-title">
        <title>{`${meeting.title} · Zen · MeetCost`}</title>
        <button type="button" className="button button-soft zen-exit" onClick={exitZen}>
          <Minimize2 size={16} aria-hidden="true" />
          Exit Zen
        </button>
        <BrightCoin3D size={300} className="zen-coin" />
        <p className="eyebrow">Zen mode · {meeting.department}</p>
        <h1 id="zen-live-title">{meeting.title}</h1>
        <p className="zen-timer">{formatElapsed(elapsedMs)}</p>
        <p className="zen-cost">
          <span className="visually-hidden">Cost so far: </span>
          <CountUp value={cost} format={format} />
        </p>
        <EquivalentTicker cost={cost} className="zen-equivalent" />
        <p className="hint">{format(perMinute)} per minute</p>
      </section>
    );
  }

  return (
    <div className="live-layout">
      <title>{`${meeting.title} · MeetCost`}</title>
      {isLive ? (
        <section className={`card live-details live-details-${buddyLevel}`}>
          <div className="live-head">
            <div className="live-head-text">
              <PageHeading>{meeting.title}</PageHeading>
              <p className="muted">
                {meeting.department} · {formatPeople(meeting.attendees)}
              </p>
            </div>
            <CostBuddy3D level={buddyLevel} size={104} className="live-buddy" />
          </div>

          <dl className="live-figures">
            <div>
              <dt>Cost so far</dt>
              <dd className="live-cost-block">
                <span className={`live-cost live-cost-${buddyLevel}`}>
                  <LiveCostPulse cost={cost} perMinute={perMinute} elapsedMs={elapsedMs} />
                  <span className="live-cost-amount">
                    <CountUp value={cost} format={format} />
                  </span>
                </span>
                <EquivalentTicker cost={cost} className="live-equivalent" />
              </dd>
            </div>
            <div>
              <dt>Elapsed time</dt>
              <dd className="big-number">{formatElapsed(elapsedMs)}</dd>
            </div>
          </dl>
          <p className="hint">
            {format(perMinute)} per minute. The final cost is worked out when the meeting ends.
          </p>

          <EndMeetingForm
            meetingId={id}
            isOverLimit={isOverLimit(elapsedMs)}
            onEnded={showResult}
          />
        </section>
      ) : (
        <div>
          {isZen && (
            <button type="button" className="button button-soft zen-exit" onClick={exitZen}>
              <Minimize2 size={16} aria-hidden="true" />
              Exit Zen
            </button>
          )}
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
