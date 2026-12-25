import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const UiContext = createContext(null);

// Small client-side UI switches shared by the header, chat, Zen mode and the
// command palette. Nothing here is saved or sent to the server.
export function UiProvider({ children }) {
  const [isZen, setIsZen] = useState(false);
  const [isPaletteOpen, setPaletteOpen] = useState(false);
  const [isChatOpen, setChatOpen] = useState(false);

  const toggleZen = useCallback(() => {
    setIsZen((zen) => {
      // Chat stays out of the way while Zen mode is on.
      setChatOpen(false);
      return !zen;
    });
  }, []);

  const value = useMemo(
    () => ({
      isZen,
      setIsZen,
      toggleZen,
      isPaletteOpen,
      setPaletteOpen,
      isChatOpen,
      setChatOpen,
    }),
    [isZen, toggleZen, isPaletteOpen, isChatOpen]
  );

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi() {
  const value = useContext(UiContext);
  if (!value) throw new Error('useUi must be used inside UiProvider');
  return value;
}
