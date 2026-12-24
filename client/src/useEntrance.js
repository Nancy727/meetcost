import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';

// Slides an element's children in once, when it first appears. They can be used
// straight away, and nothing moves when the system asks for less motion.
export function useEntrance(container) {
  useLayoutEffect(() => {
    if (!container.current) return undefined;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(container.current.children, {
        y: 16,
        opacity: 0,
        duration: 0.4,
        stagger: 0.07,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    });
    return () => media.revert();
  }, [container]);
}
