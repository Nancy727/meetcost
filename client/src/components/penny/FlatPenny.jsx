import { COIN, getLandingPlaces, JAR, JAR_X, PENNY_X, POSES, VIEW } from '../../penny.js';

// In an SVG y grows downwards, so heights above the floor are negative here.
const VIEW_BOX = [-VIEW.width / 2, -(VIEW.bottom + VIEW.height), VIEW.width, VIEW.height].join(' ');

// The coins at the back are drawn first.
const COINS = getLandingPlaces()
  .map((place, index) => ({ ...place, index }))
  .sort((a, b) => a.z - b.z);

const MOUTHS = {
  smile: <path className="penny-line" d="M-.2 0Q0 .2 .2 0" />,
  grin: <path className="penny-ink" d="M-.24-.02Q0 .38 .24-.02Z" />,
  frown: <path className="penny-line" d="M-.14 .1Q0-.08 .14 .1" />,
  open: <ellipse className="penny-ink" cy="0.06" rx="0.13" ry="0.17" />,
  flat: <path className="penny-line" d="M-.08 .04H.08" />,
};

function Eye({ kind }) {
  if (kind === 'closed') return <path className="penny-line" d="M-.1 0Q0 .1 .1 0" />;
  const radius = kind === 'wide' ? 0.14 : 0.09;
  return (
    <>
      <circle className="penny-ink" r={radius} />
      <circle className="penny-glint" cx={radius * 0.35} cy={-radius * 0.35} r={radius * 0.3} />
    </>
  );
}

// Where an arm hangs and how far it is raised. side is -1 for the left of the
// picture and 1 for the right.
export function getArmTransform(side, degrees) {
  return `translate(${side * 0.7} 0.12) rotate(${-side * degrees})`;
}

// Penny alone, centred on 0, 0. rightArmRef lets MiniPenny wave.
export function Penny({ mood, rightArmRef }) {
  const pose = POSES[mood];

  return (
    <g>
      {[-1, 1].map((side) => (
        <g key={side}>
          <ellipse className="penny-gold" cx={side * 0.28} cy="0.83" rx="0.18" ry="0.1" />
          <path
            className="penny-arm"
            d="M0 0V.38"
            ref={side === 1 ? rightArmRef : undefined}
            transform={getArmTransform(side, pose.arms)}
          />
        </g>
      ))}
      <circle className="penny-gold" r="0.75" />
      <circle className="penny-edge" r="0.63" />

      <g transform={`translate(${pose.gaze * 0.12} 0)`}>
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${side * 0.24} -0.12)`}>
            <Eye kind={pose.eyes} />
            <path
              className="penny-line"
              d="M-.1 0H.1"
              transform={`translate(0 ${-0.2 - pose.browLift * 0.08}) rotate(${side * pose.browTilt})`}
            />
          </g>
        ))}
        <circle className="penny-cheek" cx="-0.41" cy="0.1" r="0.09" />
        <circle className="penny-cheek" cx="0.41" cy="0.1" r="0.09" />
        <g transform="translate(0 0.2)">{MOUTHS[pose.mouth]}</g>
      </g>

      {mood === 'celebrating' && (
        <g>
          <circle className="penny-mint" cx="-0.9" cy="-1.1" r="0.06" />
          <circle className="penny-coral" cx="-0.4" cy="-1.4" r="0.06" />
          <circle className="penny-gold" cx="0.1" cy="-1.2" r="0.06" />
          <circle className="penny-mint" cx="0.5" cy="-1.5" r="0.06" />
          <circle className="penny-coral" cx="0.9" cy="-1.1" r="0.06" />
        </g>
      )}
      {mood === 'asleep' && (
        <g>
          <path className="penny-line" d="M.6-1H.78L.6-.78H.78" />
          <path className="penny-line" d="M.9-1.45H1.16L.9-1.13H1.16" />
        </g>
      )}
    </g>
  );
}

function Jar({ coinCount }) {
  const outer = JAR.radius + 0.05;

  return (
    <g transform={`translate(${JAR_X} 0)`}>
      <rect className="jar-glass" x={-outer} y={-JAR.height} width={2 * outer} height={JAR.height + 0.05} rx="0.1" />
      {COINS.filter(({ index }) => index < coinCount).map(({ x, y, index }) => (
        <rect
          key={index}
          className="jar-coin"
          x={x - COIN.radius}
          y={-y - COIN.thickness / 2}
          width={2 * COIN.radius}
          height={COIN.thickness}
          rx="0.04"
        />
      ))}
      <rect className="jar-rim" x={-outer - 0.05} y={-JAR.height - 0.06} width={2 * outer + 0.1} height="0.12" rx="0.06" />
    </g>
  );
}

// Penny and the jar without 3D or movement: shown first, and kept if 3D fails.
export default function FlatPenny({ mood, coinCount }) {
  return (
    <svg className="penny-flat" viewBox={VIEW_BOX}>
      <g transform={`translate(${PENNY_X} -0.95)`}>
        <Penny mood={mood} />
      </g>
      <Jar coinCount={coinCount} />
    </svg>
  );
}
