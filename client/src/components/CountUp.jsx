import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useReducedMotion } from '../useReducedMotion.js';

const SECONDS = 0.8;

// A number that counts up to its value. Screen readers get only the final number.
export default function CountUp({ value, format }) {
  const isReduced = useReducedMotion();
  const text = useRef(null);
  const shown = useRef(0);

  useLayoutEffect(() => {
    const counter = { value: isReduced ? value : shown.current };
    const show = () => {
      shown.current = counter.value;
      text.current.textContent = format(counter.value);
    };
    show();
    if (isReduced) return undefined;

    const tween = gsap.to(counter, {
      value,
      duration: SECONDS,
      ease: 'power2.out',
      snap: { value: 0.01 },
      onUpdate: show,
      // Snapping can leave a tiny rounding error, so finish on the exact value.
      onComplete: () => {
        counter.value = value;
        show();
      },
    });
    return () => {
      tween.kill();
    };
  }, [value, format, isReduced]);

  return (
    <>
      <span ref={text} aria-hidden="true" />
      <span className="visually-hidden">{format(value)}</span>
    </>
  );
}
