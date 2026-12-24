import { useLayoutEffect, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { gsap } from 'gsap';
import { PENNY_X, POSES } from '../../penny.js';
import Confetti from './Confetti.jsx';

const SIDES = [-1, 1]; // -1 is the left of the picture and 1 is the right.
const POSE_SECONDS = 0.3;
const toRadians = (degrees) => (degrees * Math.PI) / 180;

// Part of a ring, centred on the bottom for a smile or on the top for a frown.
function Curve({ radius, degrees, isSmile, y, colour }) {
  const arc = toRadians(degrees);
  return (
    <mesh position-y={y} rotation-z={(isSmile ? 1.5 : 0.5) * Math.PI - arc / 2}>
      <torusGeometry args={[radius, 0.026, 8, 24, arc]} />
      <meshStandardMaterial color={colour} />
    </mesh>
  );
}

function Eye({ kind, colours }) {
  if (kind === 'closed') {
    return <Curve radius={0.1} degrees={130} isSmile y={0.05} colour={colours.ink} />;
  }
  return (
    <group scale={kind === 'wide' ? 1.55 : 1}>
      <mesh scale={[1, 1, 0.4]}>
        <sphereGeometry args={[0.09, 24, 16]} />
        <meshStandardMaterial color={colours.ink} roughness={0.4} />
      </mesh>
      <mesh position={[0.03, 0.03, 0.035]}>
        <sphereGeometry args={[0.025, 12, 8]} />
        <meshBasicMaterial color={colours.white} />
      </mesh>
    </group>
  );
}

function Mouth({ kind, colours }) {
  const { ink } = colours;
  switch (kind) {
    case 'smile':
      return <Curve radius={0.19} degrees={140} isSmile y={0.1} colour={ink} />;
    case 'frown':
      return <Curve radius={0.15} degrees={120} y={-0.15} colour={ink} />;
    case 'grin':
      return (
        <mesh position-y={0.04}>
          <circleGeometry args={[0.23, 32, Math.PI, Math.PI]} />
          <meshStandardMaterial color={ink} />
        </mesh>
      );
    case 'open':
      return (
        <mesh position-y={-0.06} scale={[0.13, 0.17, 0.03]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color={ink} />
        </mesh>
      );
    default:
      return (
        <mesh position-y={-0.04} rotation-z={Math.PI / 2}>
          <capsuleGeometry args={[0.026, 0.14, 4, 8]} />
          <meshStandardMaterial color={ink} />
        </mesh>
      );
  }
}

// Moves every part to its pose. The last mood may have left any of them mid-movement.
function addPose(timeline, parts, mood) {
  const pose = POSES[mood];
  const move = { duration: POSE_SECONDS, ease: 'power2.out' };
  const { whole, body, face, eyelids, brows, arms } = parts;
  const lean = mood === 'asleep' ? 0.14 : 0;

  timeline
    .to(whole.position, { x: 0, y: 0, ...move }, 0)
    .to(whole.rotation, { z: lean, ...move }, 0)
    .to(body.rotation, { x: 0, y: pose.gaze * 0.35, ...move }, 0)
    .to(body.scale, { y: 1, ...move }, 0)
    .to(face.position, { x: pose.gaze * 0.06, ...move }, 0)
    .to(eyelids.scale, { y: 1, ...move }, 0);

  SIDES.forEach((side, index) => {
    timeline
      .to(brows[index].position, { y: pose.browLift * 0.08, ...move }, 0)
      .to(brows[index].rotation, { z: -side * toRadians(pose.browTilt), ...move }, 0)
      .to(arms[index].rotation, { z: side * toRadians(pose.arms), ...move }, 0);
  });
}

function addSway(timeline, { whole }) {
  const z = [0, 0.05, 0, -0.05, 0];
  timeline.to(whole.rotation, { keyframes: { z, easeEach: 'sine.inOut' }, duration: 5, repeat: -1 }, POSE_SECONDS);
}

function addBlink(timeline, { eyelids }) {
  timeline.to(
    eyelids.scale,
    { keyframes: { y: [1, 0.1, 1] }, duration: 0.2, repeat: -1, repeatDelay: 3 },
    1.5
  );
}

// Short bursts, so a long expensive meeting does not shake without a pause.
function addShake(timeline, { whole }) {
  const bursts = gsap.timeline({ repeat: -1, repeatDelay: 1 });
  bursts.to(whole.position, { keyframes: { x: [0, 0.04, 0, -0.04, 0] }, duration: 0.16, repeat: 5 });
  timeline.add(bursts, POSE_SECONDS);
}

function addBreathing(timeline, { body }) {
  timeline.to(
    body.scale,
    { y: 1.03, duration: 1.6, ease: 'sine.inOut', repeat: -1, yoyo: true },
    POSE_SECONDS
  );
}

function addJumps(timeline, { whole }) {
  timeline.to(
    whole.position,
    { y: 0.5, duration: 0.24, ease: 'power2.out', repeat: 5, yoyo: true },
    POSE_SECONDS
  );
}

function addNods(timeline, { body }) {
  timeline.to(
    body.rotation,
    { keyframes: { x: [0, 0.3, 0], easeEach: 'sine.inOut' }, duration: 0.55, repeat: 2 },
    POSE_SECONDS
  );
}

function addMovement(timeline, parts, mood, playsEnding) {
  if (mood === 'panicking') return addShake(timeline, parts);
  if (mood === 'asleep') return addBreathing(timeline, parts);

  addBlink(timeline, parts);
  if (mood === 'calm') addSway(timeline, parts);
  if (mood === 'celebrating' && playsEnding) addJumps(timeline, parts);
  if (mood === 'nodding' && playsEnding) addNods(timeline, parts);
  return undefined;
}

// False once reduce motion has been on during this ending, so that turning it off
// later does not play an old ending.
function usePlaysEnding(mood, endingPlays, isReduced) {
  const [current, setCurrent] = useState({ mood, endingPlays, wasReduced: isReduced });
  const isNew = current.mood !== mood || current.endingPlays !== endingPlays;

  if (isNew || (isReduced && !current.wasReduced)) {
    setCurrent({ mood, endingPlays, wasReduced: isReduced });
  }
  return endingPlays > 0 && !current.wasReduced;
}

export default function Penny3D({ mood, endingPlays, isReduced, colours }) {
  const playsEnding = usePlaysEnding(mood, endingPlays, isReduced);
  const invalidate = useThree((state) => state.invalidate);
  const whole = useRef(null);
  const body = useRef(null);
  const face = useRef(null);
  const eyelids = useRef(null);
  const brows = useRef([]);
  const arms = useRef([]);
  const pose = POSES[mood];

  useLayoutEffect(() => {
    const parts = {
      whole: whole.current,
      body: body.current,
      face: face.current,
      eyelids: eyelids.current,
      brows: brows.current,
      arms: arms.current,
    };
    const timeline = gsap.timeline();
    addPose(timeline, parts, mood);

    if (isReduced) {
      timeline.progress(1); // Straight to the pose, without the movement.
      invalidate();
    } else {
      addMovement(timeline, parts, mood, playsEnding);
    }
    return () => {
      timeline.kill();
    };
    // A new endingPlays replays the same ending.
  }, [mood, endingPlays, playsEnding, isReduced, invalidate]);

  return (
    <group position-x={PENNY_X}>
      <group ref={whole}>
        {SIDES.map((side) => (
          <mesh key={side} position={[side * 0.28, 0.13, 0.08]} scale={[0.18, 0.12, 0.24]}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshStandardMaterial color={colours.darkGold} roughness={0.5} />
          </mesh>
        ))}

        <group ref={body} position-y={0.95}>
          {/* A flat coin with a ring around it, which makes the edge round. */}
          <mesh rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.62, 0.62, 0.26, 48]} />
            <meshStandardMaterial color={colours.gold} roughness={0.45} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.62, 0.13, 20, 64]} />
            <meshStandardMaterial color={colours.gold} roughness={0.45} />
          </mesh>
          <mesh position-z={0.13}>
            <torusGeometry args={[0.57, 0.015, 8, 64]} />
            <meshStandardMaterial color={colours.darkGold} />
          </mesh>

          {SIDES.map((side, index) => (
            <group
              key={side}
              ref={(arm) => {
                arms.current[index] = arm;
              }}
              position={[side * 0.7, -0.12, 0]}
            >
              <mesh position-y={-0.19}>
                <capsuleGeometry args={[0.07, 0.3, 8, 16]} />
                <meshStandardMaterial color={colours.darkGold} roughness={0.5} />
              </mesh>
            </group>
          ))}

          <group ref={face} position-z={0.15}>
            <group ref={eyelids} position-y={0.12}>
              {SIDES.map((side) => (
                <group key={side} position-x={side * 0.24}>
                  <Eye kind={pose.eyes} colours={colours} />
                </group>
              ))}
            </group>
            {SIDES.map((side) => (
              <mesh key={side} position={[side * 0.41, -0.1, -0.01]} scale={[1, 0.8, 0.2]}>
                <sphereGeometry args={[0.09, 24, 16]} />
                <meshStandardMaterial color={colours.blush} roughness={0.8} />
              </mesh>
            ))}
            {SIDES.map((side, index) => (
              <group key={side} position={[side * 0.24, 0.32, 0]}>
                <group
                  ref={(brow) => {
                    brows.current[index] = brow;
                  }}
                >
                  <mesh rotation-z={Math.PI / 2}>
                    <capsuleGeometry args={[0.026, 0.18, 4, 8]} />
                    <meshStandardMaterial color={colours.ink} />
                  </mesh>
                </group>
              </group>
            ))}
            <group position-y={-0.2}>
              <Mouth kind={pose.mouth} colours={colours} />
            </group>
          </group>
        </group>
      </group>

      {mood === 'celebrating' && playsEnding && <Confetti key={endingPlays} colours={colours} />}
    </group>
  );
}
