import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Color } from 'three';
import { VIEW } from '../../penny.js';
import { useReducedMotion } from '../../useReducedMotion.js';
import CoinJar3D from './CoinJar3D.jsx';
import Penny3D from './Penny3D.jsx';

// Far enough back for VIEW to fill the canvas, and a little above, to see into the jar.
const FIELD_OF_VIEW = 25; // Degrees.
const CENTRE_Y = VIEW.bottom + VIEW.height / 2;
const DISTANCE = VIEW.height / 2 / Math.tan((FIELD_OF_VIEW / 2) * (Math.PI / 180));
const CAMERA = { fov: FIELD_OF_VIEW, position: [0, CENTRE_Y + 1, DISTANCE] };

function subscribeToVisibility(onChange) {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
}

function usePageHidden() {
  return useSyncExternalStore(subscribeToVisibility, () => document.hidden);
}

// The colours stay in styles.css only.
function readColours() {
  const styles = getComputedStyle(document.documentElement);
  const read = (name) => styles.getPropertyValue(name).trim();
  return {
    gold: read('--gold'),
    darkGold: new Color(read('--gold')).multiplyScalar(0.75),
    ink: read('--ink'),
    white: read('--white'),
    mint: read('--mint'),
    paleMint: read('--pale-mint'),
    coral: read('--coral'),
    blush: read('--blush'),
  };
}

// Draws each frame, and reports the first one. Also reports an error while drawing,
// which React cannot catch, and the browser taking the 3D context away.
function SceneRenderer({ onReady, onFail }) {
  const canvas = useThree((state) => state.gl.domElement);
  const isReady = useRef(false);

  useFrame(({ gl, scene, camera }) => {
    try {
      gl.render(scene, camera);
    } catch (error) {
      console.error(error);
      onFail();
      return;
    }
    if (isReady.current) return;
    isReady.current = true;
    onReady();
  }, 1); // Any number above 0 stops fiber from drawing the frame as well.

  useLayoutEffect(() => {
    canvas.addEventListener('webglcontextlost', onFail);
    return () => canvas.removeEventListener('webglcontextlost', onFail);
  }, [canvas, onFail]);

  return null;
}

// Everything that needs three or gsap is imported from here, so it loads separately.
// Fiber frees the 3D memory when this leaves the page.
export default function PennyScene({ mood, coinCount, endingPlays, onReady, onFail }) {
  const isHidden = usePageHidden();
  const isReduced = useReducedMotion();
  const [colours] = useState(readColours);

  // "demand" draws only when something changes. gsap also waits while the tab is hidden,
  // because browsers give hidden tabs no animation frames.
  const visibleLoop = isReduced ? 'demand' : 'always';

  return (
    <Canvas
      flat
      dpr={[1, 2]}
      frameloop={isHidden ? 'never' : visibleLoop}
      camera={CAMERA}
      onCreated={({ camera }) => camera.lookAt(0, CENTRE_Y, 0)}
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={1.3} />
      <directionalLight position={[-3, 5, 6]} intensity={2.2} />
      <SceneRenderer onReady={onReady} onFail={onFail} />
      <Penny3D mood={mood} endingPlays={endingPlays} isReduced={isReduced} colours={colours} />
      <CoinJar3D
        coinCount={coinCount}
        isHidden={isHidden}
        isReduced={isReduced}
        colours={colours}
      />
    </Canvas>
  );
}
