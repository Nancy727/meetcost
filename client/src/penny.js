// Penny's rules from docs/PENNY.md, without React or three, so they are easy to test.
export const RUPEES_PER_COIN = 25;
export const MAX_COINS = 60;

const WORRIED_FROM = 500;
const PANICKING_FROM = 1500;

export const LIVE_MOODS = ['calm', 'worried', 'panicking'];
export const ENDING_MOODS = ['celebrating', 'nodding', 'asleep'];

const MOOD_BY_RATING = new Map([
  ['high', 'celebrating'],
  ['medium', 'nodding'],
  ['low', 'asleep'],
]);

// How Penny looks in each mood. The 3D and the flat Penny both use these.
// browLift: how far the brows rise, from 0 to 1
// browTilt: degrees; above 0 raises the inner ends, which looks worried
// arms: degrees; 0 hangs straight down and 180 points straight up
// gaze: 0 looks ahead and 1 looks at the jar
export const POSES = {
  calm: { eyes: 'open', mouth: 'smile', browLift: 0, browTilt: 0, arms: 35, gaze: 0 },
  worried: { eyes: 'open', mouth: 'frown', browLift: 0.6, browTilt: 18, arms: 20, gaze: 1 },
  panicking: { eyes: 'wide', mouth: 'open', browLift: 1, browTilt: 12, arms: 150, gaze: 0 },
  celebrating: { eyes: 'open', mouth: 'grin', browLift: 0.6, browTilt: 0, arms: 140, gaze: 0 },
  nodding: { eyes: 'open', mouth: 'smile', browLift: 0.3, browTilt: 0, arms: 25, gaze: 0 },
  asleep: { eyes: 'closed', mouth: 'flat', browLift: 0, browTilt: 0, arms: 8, gaze: 0 },
};

export function getCoinCount(cost) {
  if (!(cost > 0)) return 0; // Also covers a missing cost.
  return Math.min(MAX_COINS, Math.floor(cost / RUPEES_PER_COIN));
}

export function getMood({ cost, status, rating }) {
  if (status === 'completed' && MOOD_BY_RATING.has(rating)) return MOOD_BY_RATING.get(rating);
  if (cost >= PANICKING_FROM) return 'panicking';
  return cost >= WORRIED_FROM ? 'worried' : 'calm';
}

// The part of the scene that is shown, in scene units. The floor is at y = 0.
// Both drawings use these, so nothing jumps when the 3D one takes over.
export const VIEW = { width: 4.8, height: 3.6, bottom: -0.45 };
export const PENNY_X = -1.15;
export const JAR_X = 1.15;

// Sizes in scene units. The jar is measured inside the glass.
export const JAR = { radius: 0.9, height: 1.6 };
export const COIN = { radius: 0.3, thickness: 0.1 };

const COINS_PER_LAYER = 5;
const RING_RADIUS = 0.54;
const LAYER_HEIGHT = 0.105; // Slightly more than a coin, so layers never touch.

// The centre of each coin, in the order they land. The middle of the jar floor is 0, 0, 0.
// Each layer is a ring, turned by half a step so its coins rest across two below.
export function getLandingPlaces() {
  return Array.from({ length: MAX_COINS }, (_, index) => {
    const layer = Math.floor(index / COINS_PER_LAYER);
    const step = (index % COINS_PER_LAYER) + (layer % 2) / 2;
    const angle = (step / COINS_PER_LAYER) * 2 * Math.PI;
    return {
      x: RING_RADIUS * Math.cos(angle),
      y: (layer + 0.5) * LAYER_HEIGHT,
      z: RING_RADIUS * Math.sin(angle),
    };
  });
}
