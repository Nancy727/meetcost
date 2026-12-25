import { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { AdditiveBlending, CanvasTexture } from 'three';
import { useEffects } from '../EffectsContext.jsx';
import { hasWebGL2 } from '../webgl.js';

// A soft round glow drawn once and reused by the points and the bokeh lights.
function makeBokehTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.45, 'rgba(255, 255, 255, 0.5)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

// Small deterministic random numbers, so the scene is the same on every visit.
function makeRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PALETTE = ['#F2C9A4', '#F5E1B8', '#C9DEC2', '#F4B8A6', '#FFF1DC'];
const POINT_COUNT = 48;

const BLOBS = [
  { position: [-6.2, 2.8, -4], scale: 7.5, color: '#F7D9B8', opacity: 0.5, speed: 0.55 },
  { position: [6.4, -2.4, -3.5], scale: 8.5, color: '#F3E2B8', opacity: 0.5, speed: 0.45 },
  { position: [4.8, 3.4, -5], scale: 6.5, color: '#CFE0C8', opacity: 0.45, speed: 0.5 },
  { position: [-4.6, -3.4, -4.5], scale: 6.8, color: '#F6C3B2', opacity: 0.4, speed: 0.6 },
  { position: [0.4, 0.3, -6.5], scale: 9, color: '#FFEFD8', opacity: 0.45, speed: 0.4 },
];

function toRgb(hex) {
  const number = parseInt(hex.slice(1), 16);
  return [((number >> 16) & 255) / 255, ((number >> 8) & 255) / 255, (number & 255) / 255];
}

function BokehLights({ texture }) {
  const group = useRef(null);
  const look = useRef({ x: 0, y: 0 });

  const particles = useMemo(() => {
    const random = makeRandom(11);
    const positions = new Float32Array(POINT_COUNT * 3);
    const colors = new Float32Array(POINT_COUNT * 3);
    for (let i = 0; i < POINT_COUNT; i += 1) {
      positions[i * 3] = (random() - 0.5) * 20;
      positions[i * 3 + 1] = (random() - 0.5) * 12;
      positions[i * 3 + 2] = -6 + random() * 7;
      const [r, g, b] = toRgb(PALETTE[Math.floor(random() * PALETTE.length)]);
      colors[i * 3] = r;
      colors[i * 3 + 1] = g;
      colors[i * 3 + 2] = b;
    }
    return { positions, colors };
  }, []);

  useEffect(() => {
    const onMove = (event) => {
      look.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      look.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;
    const ease = Math.min(1, delta * 1.6);
    node.position.x += (-look.current.x * 0.7 - node.position.x) * ease;
    node.position.y += (look.current.y * 0.5 - node.position.y) * ease;
    const time = state.clock.elapsedTime;
    node.rotation.y = Math.sin(time * 0.08) * 0.1;
    node.rotation.x = Math.cos(time * 0.06) * 0.05;
  });

  return (
    <group ref={group}>
      <points rotation-z={0.35}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particles.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[particles.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={texture}
          size={0.62}
          sizeAttenuation
          vertexColors
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>

      {BLOBS.map(({ position, scale, color, opacity, speed }) => (
        <Float
          key={color + position[0]}
          speed={speed}
          rotationIntensity={0}
          floatIntensity={0.8}
          floatingRange={[-0.35, 0.35]}
        >
          <sprite position={position} scale={[scale, scale, 1]}>
            <spriteMaterial
              map={texture}
              color={color}
              transparent
              opacity={opacity}
              depthWrite={false}
            />
          </sprite>
        </Float>
      ))}
    </group>
  );
}

class SceneBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

// A warm, sunlit bokeh drift behind the whole page. It follows the pointer gently.
// It is left out when the system asks for less motion, or when 3D is paused.
export default function AmbientBackground() {
  const { is3DOn } = useEffects();
  const [supported, setSupported] = useState(false);
  const [failed, setFailed] = useState(false);
  const [texture] = useState(makeBokehTexture);

  useEffect(() => {
    setSupported(hasWebGL2());
  }, []);

  // The texture is made outside the scene, so free it when the page leaves.
  useEffect(() => () => texture.dispose(), [texture]);

  if (!is3DOn || !supported || failed) return null;

  return (
    <div className="ambient" aria-hidden="true">
      <SceneBoundary>
        <Canvas
          flat
          dpr={[1, 1.25]}
          camera={{ position: [0, 0, 10], fov: 50 }}
          gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
          style={{ pointerEvents: 'none' }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            // If the browser takes the 3D context away, drop the scene. The
            // CSS background stays, so the page still looks warm.
            gl.domElement.addEventListener(
              'webglcontextlost',
              (event) => {
                event.preventDefault();
                setFailed(true);
              },
              { once: true }
            );
          }}
        >
          <BokehLights texture={texture} />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}
