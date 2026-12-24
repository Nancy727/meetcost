import { useEffect, useRef } from 'react';
import { formatMoney } from '../format.js';
import { RATINGS } from '../ratings.js';

// Every figure here comes from the server's reply.
export default function MeetingResult({
  meeting,
  heading: headingText = 'Meeting logged',
  nextLabel = 'Log another meeting',
  onNext,
}) {
  const heading = useRef(null);
  const rating = RATINGS[meeting.rating];

  // The form has gone, so move the keyboard and screen reader here.
  useEffect(() => {
    heading.current.focus();
  }, []);

  return (
    <section className="card">
      <h1 ref={heading} tabIndex={-1}>
        {headingText}
      </h1>
      <p>{meeting.title}</p>

      <dl className="result">
        <div>
          <dt>Cost</dt>
          <dd className="big-number">{formatMoney(meeting.totalCost)}</dd>
        </div>
        <div>
          <dt>Rating</dt>
          <dd>
            <span className={`rating rating-${meeting.rating}`}>{rating.label}</span>
            <p className="hint">{rating.reason}</p>
          </dd>
        </div>
        <div>
          <dt>Possible saving</dt>
          <dd className="big-number saving">{formatMoney(meeting.potentialSaving)}</dd>
          {meeting.potentialSaving > 0 && (
            <dd className="hint">This one could have been a written update.</dd>
          )}
        </div>
      </dl>

      <button type="button" className="button button-primary" onClick={onNext}>
        {nextLabel}
      </button>
    </section>
  );
}
