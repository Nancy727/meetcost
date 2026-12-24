import { useState } from 'react';
import { getCoinCount, getMood } from '../penny.js';
import PennyView from './penny/PennyView.jsx';

// Penny and the coin jar for one meeting.
// cost: rupees so far, or the final cost once the meeting has ended
// status: 'live' or 'completed'
// rating: 'high', 'medium' or 'low' once the meeting has ended
export default function PennyStage({ cost, status, rating }) {
  // The ending plays only for someone who was here while the meeting was live.
  const [wasLive] = useState(status === 'live');

  return (
    <PennyView
      mood={getMood({ cost, status, rating })}
      coinCount={getCoinCount(cost)}
      endingPlays={wasLive ? 1 : 0}
    />
  );
}
