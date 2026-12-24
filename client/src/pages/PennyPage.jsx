import { useState } from 'react';
import PennyView from '../components/penny/PennyView.jsx';
import { ENDING_MOODS, LIVE_MOODS, MAX_COINS } from '../penny.js';

const COIN_COUNTS = [0, 1, 20, 59, MAX_COINS];

const ENDING_LABELS = {
  celebrating: 'High rating',
  nodding: 'Medium rating',
  asleep: 'Low rating',
};

function ButtonGroup({ label, children }) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="button-row">{children}</div>
    </fieldset>
  );
}

function ChoiceButton({ isChosen, onClick, children }) {
  return (
    <button
      type="button"
      className={isChosen ? 'button button-primary' : 'button'}
      aria-pressed={isChosen}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

// For trying out Penny. App.jsx adds this page only in development.
// It sets the mood and coins separately, which a real meeting's cost cannot do.
export default function PennyPage() {
  const [mood, setMood] = useState('calm');
  const [endingPlays, setEndingPlays] = useState(0);
  const [coinCount, setCoinCount] = useState(0);
  const [isFlat, setIsFlat] = useState(false);
  const [isShown, setIsShown] = useState(true);

  function playEnding(ending) {
    setMood(ending);
    setEndingPlays((plays) => plays + 1);
  }

  function addCoins(extra) {
    setCoinCount((count) => Math.min(MAX_COINS, count + extra));
  }

  return (
    <div className="live-layout">
      <section className="card form-fields">
        <h1>Penny</h1>

        <ButtonGroup label="Mood">
          {LIVE_MOODS.map((name) => (
            <ChoiceButton key={name} isChosen={mood === name} onClick={() => setMood(name)}>
              {name[0].toUpperCase() + name.slice(1)}
            </ChoiceButton>
          ))}
        </ButtonGroup>

        <ButtonGroup label="Ending (press again to replay)">
          {ENDING_MOODS.map((name) => (
            <ChoiceButton key={name} isChosen={mood === name} onClick={() => playEnding(name)}>
              {ENDING_LABELS[name]}
            </ChoiceButton>
          ))}
        </ButtonGroup>

        <ButtonGroup label={`Coins: ${coinCount}`}>
          {COIN_COUNTS.map((count) => (
            <ChoiceButton
              key={count}
              isChosen={coinCount === count}
              onClick={() => setCoinCount(count)}
            >
              {count}
            </ChoiceButton>
          ))}
          <button type="button" className="button" onClick={() => addCoins(1)}>
            Add 1
          </button>
          <button type="button" className="button" onClick={() => addCoins(5)}>
            Add 5
          </button>
        </ButtonGroup>

        <ButtonGroup label="Drawing">
          <ChoiceButton isChosen={isFlat} onClick={() => setIsFlat(!isFlat)}>
            Flat drawing
          </ChoiceButton>
          <button type="button" className="button" onClick={() => setIsShown(!isShown)}>
            {isShown ? 'Remove Penny' : 'Show Penny'}
          </button>
        </ButtonGroup>
      </section>

      {/* The key starts the panel afresh when switching between flat and 3D. */}
      {isShown && (
        <PennyView
          key={String(isFlat)}
          mood={mood}
          coinCount={coinCount}
          endingPlays={endingPlays}
          isFlat={isFlat}
        />
      )}
    </div>
  );
}
