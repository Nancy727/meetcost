import { useEffect, useState } from 'react';
import { Mail, Users } from 'lucide-react';
import { getEfficiencyMood, getEfficiencyScore } from '../efficiency.js';

function storageKey(id) {
  return `meetcost-efficiency-${id}`;
}

function readAnswer(id) {
  try {
    const saved = window.localStorage.getItem(storageKey(id));
    if (saved === 'needed') return true;
    if (saved === 'email') return false;
    return null;
  } catch {
    return null;
  }
}

const RADIUS = 34;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// A small local score. The answer is saved in this browser only and never
// changes the meeting on the server.
export default function EfficiencyGauge({ meeting }) {
  const [wasNeeded, setWasNeeded] = useState(() => readAnswer(meeting._id));

  useEffect(() => {
    setWasNeeded(readAnswer(meeting._id));
  }, [meeting._id]);

  function choose(value) {
    setWasNeeded(value);
    try {
      window.localStorage.setItem(storageKey(meeting._id), value ? 'needed' : 'email');
    } catch {
      // The score still works for this visit when storage is blocked.
    }
  }

  const score = getEfficiencyScore({
    rating: meeting.rating,
    potentialSaving: meeting.potentialSaving,
    wasNeeded,
  });
  const mood = getEfficiencyMood(score);

  return (
    <section className={`efficiency efficiency-${mood.key}`} aria-labelledby="efficiency-heading">
      <div className="efficiency-copy">
        <p className="eyebrow">Quick score</p>
        <h2 id="efficiency-heading">Could this have been an email?</h2>
        <p className="hint">Your answer stays on this device. It does not change the saved meeting.</p>
        <div className="efficiency-choices" role="group" aria-label="Was this meeting needed?">
          <button
            type="button"
            className="choice-pill"
            aria-pressed={wasNeeded === true}
            onClick={() => choose(true)}
          >
            <Users size={16} aria-hidden="true" />
            It was needed
          </button>
          <button
            type="button"
            className="choice-pill"
            aria-pressed={wasNeeded === false}
            onClick={() => choose(false)}
          >
            <Mail size={16} aria-hidden="true" />
            Could&apos;ve been an email
          </button>
        </div>
      </div>

      <div
        className="efficiency-gauge"
        role="img"
        aria-label={`Meeting efficiency score ${score} out of 100. ${mood.label}.`}
      >
        <svg viewBox="0 0 84 84" aria-hidden="true">
          <circle className="efficiency-track" cx="42" cy="42" r={RADIUS} />
          <circle
            className="efficiency-fill"
            cx="42"
            cy="42"
            r={RADIUS}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - score / 100)}
          />
        </svg>
        <div className="efficiency-value" aria-hidden="true">
          <strong>{score}</strong>
          <span>out of 100</span>
        </div>
      </div>

      <p className="efficiency-label">
        <strong>{mood.label}</strong>
        {wasNeeded === null ? ' · Answer above to refine the score.' : ''}
      </p>
    </section>
  );
}
