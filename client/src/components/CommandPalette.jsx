import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Coins,
  House,
  LayoutDashboard,
  Maximize2,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Search,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CURRENCY_CODES } from '../currency.js';
import { useCurrency } from '../CurrencyContext.jsx';
import { useEffects } from '../EffectsContext.jsx';
import { useSound } from '../SoundContext.jsx';
import { useUi } from '../UiContext.jsx';

// A keyboard-first menu. Open it with Cmd + K or Ctrl + K.
export default function CommandPalette() {
  const navigate = useNavigate();
  const { isPaletteOpen, setPaletteOpen, toggleZen, setChatOpen, setIsZen } = useUi();
  const { isSoundOn, toggleSound } = useSound();
  const { isPaused, togglePaused, isReduced } = useEffects();
  const { currency, setCurrency } = useCurrency();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const restoreFocus = useRef(null);

  const nextCurrency = CURRENCY_CODES[(CURRENCY_CODES.indexOf(currency) + 1) % CURRENCY_CODES.length];

  const actions = useMemo(
    () => [
      {
        id: 'home',
        label: 'Go to Home',
        hint: 'The coin landing page',
        Icon: House,
        run: () => navigate('/'),
      },
      {
        id: 'dashboard',
        label: 'Go to Dashboard',
        hint: 'Weekly totals and meetings',
        Icon: LayoutDashboard,
        run: () => navigate('/dashboard'),
      },
      {
        id: 'new',
        label: 'Start a meeting',
        hint: 'Live or a past meeting',
        Icon: Plus,
        run: () => navigate('/new'),
      },
      {
        id: 'chat',
        label: 'Open MeetCost chat',
        hint: 'Ask about costs',
        Icon: MessageCircle,
        run: () => {
          setIsZen(false);
          setChatOpen(true);
        },
      },
      {
        id: 'zen',
        label: 'Toggle Zen mode',
        hint: 'Only the timer and cost',
        Icon: Maximize2,
        run: toggleZen,
      },
      {
        id: 'sound',
        label: isSoundOn ? 'Mute sounds' : 'Unmute sounds',
        hint: 'Coin clink and milestone chime',
        Icon: isSoundOn ? VolumeX : Volume2,
        run: toggleSound,
      },
      {
        id: 'effects',
        label: isPaused ? 'Resume 3D effects' : 'Pause 3D effects',
        hint: isReduced ? 'Your system asks for less motion' : 'Saves battery on this device',
        Icon: isPaused ? Play : Pause,
        run: togglePaused,
        disabled: isReduced,
      },
      {
        id: 'currency',
        label: `Switch currency to ${nextCurrency}`,
        hint: `Now showing ${currency}`,
        Icon: Coins,
        run: () => setCurrency(nextCurrency),
      },
    ],
    [
      navigate,
      toggleZen,
      isSoundOn,
      toggleSound,
      isPaused,
      togglePaused,
      isReduced,
      nextCurrency,
      currency,
      setCurrency,
      setChatOpen,
      setIsZen,
    ]
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return actions;
    return actions.filter((action) =>
      `${action.label} ${action.hint}`.toLowerCase().includes(needle)
    );
  }, [actions, query]);

  // Open and close with Cmd + K or Ctrl + K.
  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setPaletteOpen]);

  // Focus the input on open, and give focus back on close.
  useEffect(() => {
    if (!isPaletteOpen) return undefined;
    restoreFocus.current = document.activeElement;
    setQuery('');
    setActive(0);
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 40);
    return () => {
      clearTimeout(focusTimer);
      if (restoreFocus.current instanceof HTMLElement) restoreFocus.current.focus();
    };
  }, [isPaletteOpen]);

  // Close on Escape even when the focus moved away from the input.
  useEffect(() => {
    if (!isPaletteOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setPaletteOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isPaletteOpen, setPaletteOpen]);

  function close() {
    setPaletteOpen(false);
  }

  function runAction(action) {
    if (!action || action.disabled) return;
    close();
    action.run();
  }

  function handleInputKey(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((index) => (filtered.length === 0 ? 0 : (index + 1) % filtered.length));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) =>
        filtered.length === 0 ? 0 : (index - 1 + filtered.length) % filtered.length
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      runAction(filtered[active]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  }

  return (
    <AnimatePresence>
      {isPaletteOpen && (
        <motion.div
          className="palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <motion.div
            className="palette card"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          >
            <div className="palette-search">
              <Search size={18} aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                placeholder="Type a command…"
                aria-label="Search commands"
                aria-controls="palette-list"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                onKeyDown={handleInputKey}
              />
              <kbd>Esc</kbd>
            </div>

            <div id="palette-list" className="palette-list" role="listbox" aria-label="Commands">
              {filtered.map((action, index) => {
                const Icon = action.Icon;
                return (
                  <button
                    key={action.id}
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    className={`palette-item ${index === active ? 'is-active' : ''}`}
                    disabled={action.disabled}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => runAction(action)}
                  >
                    <span className="palette-icon" aria-hidden="true">
                      <Icon size={17} />
                    </span>
                    <span className="palette-text">
                      <strong>{action.label}</strong>
                      <span>{action.hint}</span>
                    </span>
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <p className="palette-empty">No commands match “{query}”.</p>
              )}
            </div>

            <p className="palette-hint">
              <kbd>↑</kbd>
              <kbd>↓</kbd> to move · <kbd>Enter</kbd> to choose
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
