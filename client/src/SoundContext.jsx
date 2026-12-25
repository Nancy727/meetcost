import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { playChimeSound, playClinkSound, playPopSound } from './sound.js';

const STORAGE_KEY = 'meetcost-sound';
const SoundContext = createContext(null);

function readSaved() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

// Sounds are off by default. The switch stays in this browser only.
export function SoundProvider({ children }) {
  const [isSoundOn, setIsSoundOn] = useState(readSaved);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, isSoundOn ? '1' : '0');
    } catch {
      // The switch still works for this visit when storage is blocked.
    }
  }, [isSoundOn]);

  const toggleSound = useCallback(() => setIsSoundOn((on) => !on), []);

  const value = useMemo(
    () => ({
      isSoundOn,
      toggleSound,
      setSoundOn: setIsSoundOn,
      playClink: () => {
        if (isSoundOn) playClinkSound();
      },
      playChime: () => {
        if (isSoundOn) playChimeSound();
      },
      playPop: () => {
        if (isSoundOn) playPopSound();
      },
    }),
    [isSoundOn, toggleSound]
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound() {
  const value = useContext(SoundContext);
  if (!value) throw new Error('useSound must be used inside SoundProvider');
  return value;
}
