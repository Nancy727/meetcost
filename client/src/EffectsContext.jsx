import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from './useReducedMotion.js';

// A small client-side switch for the 3D effects. It is kept in localStorage,
// so the choice stays after a refresh. Nothing is sent to the server.
const STORAGE_KEY = 'meetcost-pause-3d';
const EffectsContext = createContext(null);

function readSaved() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function EffectsProvider({ children }) {
  const isReduced = useReducedMotion();
  const [isPaused, setIsPaused] = useState(readSaved);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, isPaused ? '1' : '0');
    } catch {
      // The switch still works for this visit when storage is blocked.
    }
  }, [isPaused]);

  const togglePaused = useCallback(() => setIsPaused((paused) => !paused), []);

  const value = useMemo(
    () => ({
      isPaused,
      togglePaused,
      isReduced,
      // System reduced motion always wins. The toggle pauses the rest.
      is3DOn: !isPaused && !isReduced,
    }),
    [isPaused, togglePaused, isReduced]
  );

  return <EffectsContext.Provider value={value}>{children}</EffectsContext.Provider>;
}

export function useEffects() {
  const value = useContext(EffectsContext);
  if (!value) throw new Error('useEffects must be used inside EffectsProvider');
  return value;
}
