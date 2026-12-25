import { Minimize2 } from 'lucide-react';
import BrightCoin3D from './BrightCoin3D.jsx';
import { useUi } from '../UiContext.jsx';

// Zen mode on pages other than a live meeting: only the coin and a calm line.
export default function ZenOverlay() {
  const { setIsZen } = useUi();

  return (
    <section className="zen-overlay" aria-labelledby="zen-heading">
      <button
        type="button"
        className="button button-soft zen-exit"
        onClick={() => setIsZen(false)}
      >
        <Minimize2 size={16} aria-hidden="true" />
        Exit Zen
      </button>
      <BrightCoin3D size={260} className="zen-coin" />
      <h1 id="zen-heading">Zen mode</h1>
      <p className="muted">Only the calm things stay. Open a live meeting to watch its cost here.</p>
    </section>
  );
}
