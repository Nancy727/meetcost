import { Component, lazy, memo, Suspense, useCallback, useEffect, useState } from 'react';
import { RUPEES_PER_COIN } from '../../penny.js';
import FlatPenny from './FlatPenny.jsx';

const PennyScene = lazy(() => import('./PennyScene.jsx'));

function hasWebGL2() {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    // Browsers allow only a few 3D contexts at once, so give this one back.
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

// Runs once the browser has nothing more important to do.
function whenIdle(callback) {
  if (!window.requestIdleCallback) {
    const timer = setTimeout(callback, 200);
    return () => clearTimeout(timer);
  }
  const request = window.requestIdleCallback(callback, { timeout: 2000 });
  return () => window.cancelIdleCallback(request);
}

// Catches a 3D file that did not load, a renderer that did not start, and scene errors.
class SceneBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

// Shows the flat drawing until the 3D one has drawn its first frame, or for good if that fails.
function Drawing({ mood, coinCount, endingPlays, isFlat }) {
  const [canLoad, setCanLoad] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const showReady = useCallback(() => setIsReady(true), []);
  const showFlat = useCallback(() => setHasFailed(true), []);
  const uses3D = canLoad && !hasFailed;

  useEffect(() => {
    if (isFlat) return undefined;
    return whenIdle(() => setCanLoad(hasWebGL2()));
  }, [isFlat]);

  return (
    <div className="penny-drawing" aria-hidden="true">
      {!(uses3D && isReady) && <FlatPenny mood={mood} coinCount={coinCount} />}
      {uses3D && (
        <div className="penny-scene">
          <SceneBoundary onFail={showFlat}>
            <Suspense fallback={null}>
              <PennyScene
                mood={mood}
                coinCount={coinCount}
                endingPlays={endingPlays}
                onReady={showReady}
                onFail={showFlat}
              />
            </Suspense>
          </SceneBoundary>
        </div>
      )}
    </div>
  );
}

// The panel with Penny, the jar and the captions.
// Only the drawing is hidden from screen readers. The captions are ordinary text.
// endingPlays: 0 shows an ending's final pose. Any other number plays it, and a new number replays it.
// isFlat: never loads the 3D drawing
function PennyView({ mood, coinCount, endingPlays = 0, isFlat = false }) {
  return (
    <div className="card penny-stage">
      <Drawing mood={mood} coinCount={coinCount} endingPlays={endingPlays} isFlat={isFlat} />
      {mood === 'asleep' && <p className="penny-ending">This could have been an email</p>}
      <p className="hint">1 coin = ₹{RUPEES_PER_COIN}</p>
    </div>
  );
}

// The live page updates every second. This draws again only when something changed.
export default memo(PennyView);
