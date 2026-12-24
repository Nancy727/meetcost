import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { POSES } from '../../penny.js';
import { useReducedMotion } from '../../useReducedMotion.js';
import { getArmTransform, Penny } from './FlatPenny.jsx';

const RAISED = 150; // Degrees.

// A small flat Penny who waves once when the page opens, and again under the mouse.
export default function MiniPenny() {
  const isReduced = useReducedMotion();
  const arm = useRef(null);
  const wave = useRef(null);

  useLayoutEffect(() => {
    if (isReduced) return undefined;
    const element = arm.current;
    const pose = { degrees: POSES.calm.arms };
    const timeline = gsap.timeline({
      delay: 0.4,
      onUpdate: () => element.setAttribute('transform', getArmTransform(1, pose.degrees)),
    });
    timeline
      .to(pose, { degrees: RAISED, duration: 0.3, ease: 'power2.out' })
      .to(pose, { degrees: RAISED - 35, duration: 0.18, repeat: 5, yoyo: true, ease: 'sine.inOut' })
      .to(pose, { degrees: POSES.calm.arms, duration: 0.35, ease: 'power2.in' });
    wave.current = timeline;

    return () => {
      wave.current = null;
      timeline.revert();
    };
  }, [isReduced]);

  function waveAgain() {
    if (wave.current && !wave.current.isActive()) wave.current.restart();
  }

  return (
    <svg
      className="mini-penny"
      viewBox="-1.2 -1 2.4 2"
      aria-hidden="true"
      onMouseEnter={waveAgain}
    >
      <Penny mood="calm" rightArmRef={arm} />
    </svg>
  );
}
