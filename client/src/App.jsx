import { lazy, Suspense, useEffect } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router';
import { MotionConfig } from 'framer-motion';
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
import AmbientBackground from './components/AmbientBackground.jsx';
import CoinPopOverlay from './components/CoinPopOverlay.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import CurrencySwitcher from './components/CurrencySwitcher.jsx';
import MeetCostChat from './components/MeetCostChat.jsx';
import ZenOverlay from './components/ZenOverlay.jsx';
import { CurrencyProvider } from './CurrencyContext.jsx';
import { EffectsProvider, useEffects } from './EffectsContext.jsx';
import { SoundProvider, useSound } from './SoundContext.jsx';
import { UiProvider, useUi } from './UiContext.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LivePage from './pages/LivePage.jsx';
import NewMeetingPage from './pages/NewMeetingPage.jsx';

// For trying out Penny. Left out of the production build.
const PennyPage = import.meta.env.DEV ? lazy(() => import('./pages/PennyPage.jsx')) : null;

function NotFoundPage() {
  return (
    <section className="card">
      <h1>Page not found</h1>
      <p>
        Nothing lives here. <Link to="/">Go to the home page</Link>
      </p>
    </section>
  );
}

// A quick switch for slower devices. The system reduced-motion setting still
// turns the 3D scenes off on its own.
function EffectsToggle() {
  const { isPaused, togglePaused, isReduced } = useEffects();
  const label = isReduced ? '3D off' : isPaused ? '3D paused' : '3D on';
  const title = isReduced
    ? 'Your system asks for less motion, so 3D effects are off.'
    : isPaused
      ? 'Turn 3D effects back on for this device.'
      : 'Pause 3D effects for this device.';

  return (
    <button
      type="button"
      className="effects-toggle"
      aria-pressed={isPaused}
      onClick={togglePaused}
      disabled={isReduced}
      title={title}
    >
      {isPaused || isReduced ? (
        <Play size={15} aria-hidden="true" />
      ) : (
        <Pause size={15} aria-hidden="true" />
      )}
      <span>{label}</span>
    </button>
  );
}

function SoundToggle() {
  const { isSoundOn, toggleSound } = useSound();
  const title = isSoundOn
    ? 'Turn sound effects off.'
    : 'Turn sound effects on: coin clink and chime.';

  return (
    <button
      type="button"
      className="effects-toggle icon-only"
      aria-pressed={isSoundOn}
      aria-label={isSoundOn ? 'Mute sounds' : 'Unmute sounds'}
      title={title}
      onClick={toggleSound}
    >
      {isSoundOn ? (
        <Volume2 size={16} aria-hidden="true" />
      ) : (
        <VolumeX size={16} aria-hidden="true" />
      )}
    </button>
  );
}

function ZenToggle() {
  const { isZen, toggleZen } = useUi();
  const title = isZen ? 'Leave Zen mode.' : 'Enter Zen mode: only the coin, timer and cost.';

  return (
    <button
      type="button"
      className="effects-toggle icon-only"
      aria-pressed={isZen}
      aria-label={title}
      title={title}
      onClick={toggleZen}
    >
      <Maximize2 size={16} aria-hidden="true" />
    </button>
  );
}

function PaletteToggle() {
  const { setPaletteOpen } = useUi();

  return (
    <button
      type="button"
      className="effects-toggle icon-only"
      aria-label="Open command palette"
      title="Open command palette (Ctrl + K)"
      onClick={() => setPaletteOpen(true)}
    >
      <Search size={16} aria-hidden="true" />
    </button>
  );
}

function AppShell() {
  const { isZen, setIsZen, isPaletteOpen } = useUi();
  const location = useLocation();
  const isLiveRoute = location.pathname.startsWith('/live/');

  // Escape leaves Zen mode, unless the command palette is open on top.
  useEffect(() => {
    if (!isZen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape' && !isPaletteOpen) setIsZen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isZen, isPaletteOpen, setIsZen]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <AmbientBackground />
      <CoinPopOverlay />
      <CommandPalette />
      {isZen && !isLiveRoute && <ZenOverlay />}

      <div className={`site-shell ${isZen ? 'is-zen' : ''}`.trim()}>
        {!isZen && (
          <header className="site-header">
            <div className="site-header-inner">
              <Link to="/" className="brand">
                <span className="brand-mark" aria-hidden="true">
                  <Coins size={18} />
                </span>
                <span>MeetCost</span>
              </Link>

              <div className="header-actions">
                <nav aria-label="Main">
                  <NavLink to="/" end>
                    <House size={17} aria-hidden="true" />
                    <span>Home</span>
                  </NavLink>
                  <NavLink to="/dashboard">
                    <LayoutDashboard size={17} aria-hidden="true" />
                    <span>Dashboard</span>
                  </NavLink>
                  <NavLink to="/new">
                    <Plus size={17} aria-hidden="true" />
                    <span>New meeting</span>
                  </NavLink>
                </nav>
                <CurrencySwitcher />
                <PaletteToggle />
                <SoundToggle />
                <ZenToggle />
                <EffectsToggle />
              </div>
            </div>
          </header>
        )}

        <main id="main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/new" element={<NewMeetingPage />} />
            <Route path="/live/:id" element={<LivePage />} />
            {PennyPage && (
              <Route
                path="/penny"
                element={
                  <Suspense fallback={null}>
                    <PennyPage />
                  </Suspense>
                }
              />
            )}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        {!isZen && (
          <footer className="site-footer">
            <span>MeetCost</span>
            <span>See what a meeting costs while it is happening.</span>
          </footer>
        )}
      </div>

      {!isZen && <MeetCostChat />}
    </>
  );
}

export default function App() {
  return (
    <EffectsProvider>
      <CurrencyProvider>
        <SoundProvider>
          <UiProvider>
            <MotionConfig reducedMotion="user">
              <AppShell />
            </MotionConfig>
          </UiProvider>
        </SoundProvider>
      </CurrencyProvider>
    </EffectsProvider>
  );
}
