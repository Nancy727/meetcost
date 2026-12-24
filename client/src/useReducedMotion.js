import { useSyncExternalStore } from 'react';

const query = window.matchMedia('(prefers-reduced-motion: reduce)');

function subscribe(onChange) {
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

// Follows the system setting, also when it changes while the page is open.
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => query.matches);
}
