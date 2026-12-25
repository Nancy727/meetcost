import { Component, useEffect, useId, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { AdditiveBlending, CanvasTexture } from 'three';
import { onCoinPop } from '../coinEvents.js';
import { useEffects } from '../EffectsContext.jsx';
import { useSound } from '../SoundContext.jsx';
import { hasWebGL2 } from '../webgl.js';

// The rupee mark and rings are drawn once on a canvas, so no font is fetched.
function makeEmblemTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  context.clearRect(0, 0, size, size);

  context.strokeStyle = 'rgba(122, 62, 18, 0.72)';
  context.lineWidth = 10;
  context.beginPath();
  context.arc(256, 256, 214, 0, Math.PI * 2);
  context.stroke();

  context.lineWidth = 4;
  context.beginPath();
  context.arc(256, 256, 188, 0, Math.PI * 2);
  context.stroke();

  context.fillStyle = '#7a3e12';
  context.font = '700 280px "Segoe UI Symbol", "Nirmala UI", "DejaVu Sans", Georgia, serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('₹', 256, 276);
  return new CanvasTexture(canvas);
}

function makeGlintTexture() {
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
  gradient.addColorStop(0.28, 'rgba(255, 240, 204, 0.75)');
  gradient.addColorStop(1, 'rgba(255, 220, 160, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

const SPIN_SPEED = 0.55;
const BURST_SECONDS = 1.2;

// One shiny coin. It turns slowly when calm. A burst adds two quick flips,
// a scale pop and a bright glint.
function Coin({ spinning, burstKey, look }) {
  const tilt = useRef(null);
  const flipper = useRef(null);
  const glint = useRef(null);
  const burst = useRef({ start: -10, key: burstKey });
  const [emblem] = useState(makeEmblemTexture);
  const [glintTexture] = useState(makeGlintTexture);

  useEffect(
    () => () => {
      emblem.dispose();
      glintTexture.dispose();
    },
    [emblem, glintTexture]
  );

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const step = Math.min(delta, 0.05);

    if (burst.current.key !== burstKey) {
      burst.current.key = burstKey;
      burst.current.start = time;
    }
    const burstTime = time - burst.current.start;
    const isBurst = burstTime >= 0 && burstTime < BURST_SECONDS;
    const part = isBurst ? burstTime / BURST_SECONDS : 1;

    if (flipper.current) {
      const extraSpin = isBurst ? (1 - (1 - part) ** 3) * Math.PI * 4 : 0;
      flipper.current.rotation.y = (spinning ? time * SPIN_SPEED : 0) + extraSpin;
      const pop = isBurst ? Math.sin(part * Math.PI) * 0.22 : 0;
      flipper.current.scale.setScalar(1 + pop);
      flipper.current.position.y =
        Math.sin(time * 1.3) * 0.06 + (isBurst ? Math.sin(part * Math.PI) * 0.18 : 0);
    }

    if (tilt.current) {
      const ease = Math.min(1, step * 3);
      tilt.current.rotation.x +=
        (Math.sin(time * 0.7) * 0.1 + look.current.y * 0.16 - tilt.current.rotation.x) * ease;
      tilt.current.rotation.z +=
        (Math.cos(time * 0.6) * 0.05 - look.current.x * 0.1 - tilt.current.rotation.z) * ease;
    }

    if (glint.current) {
      const flash = isBurst ? Math.sin(part * Math.PI) : 0;
      glint.current.material.opacity = 0.2 + Math.sin(time * 0.9) * 0.06 + flash * 0.8;
      glint.current.rotation.z = time * 0.35 + (isBurst ? part * 2.4 : 0);
      const size = 1.7 + flash * 2.4;
      glint.current.scale.set(size, size, 1);
      glint.current.position.set(0.3 + flash * 0.4, 0.35, 1.45);
    }
  });

  return (
    <group ref={tilt} rotation={[0.12, 0, -0.06]}>
      <group ref={flipper}>
        {/* The thick coin body and its raised rim */}
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[1.15, 1.15, 0.16, 72]} />
          <meshStandardMaterial color="#f6b84d" metalness={1} roughness={0.16} envMapIntensity={1.25} />
        </mesh>
        <mesh>
          <torusGeometry args={[1.13, 0.095, 32, 96]} />
          <meshStandardMaterial color="#ffcf74" metalness={1} roughness={0.1} envMapIntensity={1.4} />
        </mesh>
        <mesh position={[0, 0, 0.076]}>
          <torusGeometry args={[0.91, 0.026, 20, 96]} />
          <meshStandardMaterial color="#ffe0a0" metalness={1} roughness={0.12} envMapIntensity={1.3} />
        </mesh>

        {/* The face and the back, each with the rupee mark */}
        <mesh position={[0, 0, 0.083]}>
          <circleGeometry args={[0.9, 64]} />
          <meshStandardMaterial map={emblem} transparent metalness={0.7} roughness={0.26} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0, -0.083]} rotation-y={Math.PI}>
          <circleGeometry args={[0.9, 64]} />
          <meshStandardMaterial map={emblem} transparent metalness={0.7} roughness={0.26} depthWrite={false} />
        </mesh>
      </group>

      {/* The warm glint that flashes on a flip */}
      <sprite ref={glint} position={[0.3, 0.35, 1.45]} scale={[1.7, 1.7, 1]}>
        <spriteMaterial
          map={glintTexture}
          color="#fff4dc"
          transparent
          opacity={0.22}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </sprite>
    </group>
  );
}

function FlatCoin() {
  const rawId = useId();
  const gid = `coin-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg className="coin-flat" viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <radialGradient id={gid} cx="34%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#fff2cc" />
          <stop offset="38%" stopColor="#f8c25e" />
          <stop offset="78%" stopColor="#e59a35" />
          <stop offset="100%" stopColor="#b8681f" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="92" fill={`url(#${gid})`} stroke="#c07a2c" strokeWidth="4" />
      <circle cx="100" cy="100" r="79" fill="none" stroke="#9a561c" strokeWidth="3" opacity="0.55" />
      <circle cx="100" cy="100" r="66" fill="none" stroke="#fff3d2" strokeWidth="2" opacity="0.6" />
      <text
        x="100"
        y="134"
        textAnchor="middle"
        fontSize="94"
        fontWeight="700"
        fill="#8a4a16"
        fontFamily="Georgia, 'Times New Roman', serif"
      >
        ₹
      </text>
      <ellipse cx="72" cy="56" rx="20" ry="8" fill="#ffffff" opacity="0.45" transform="rotate(-28 72 56)" />
    </svg>
  );
}

class SceneBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onFail?.();
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

// The bright penny coin. It spins, follows the pointer a little, and pops on
// click or when a coin event fires. It falls back to a flat drawing when 3D is
// off, paused or unsupported.
export default function BrightCoin3D({
  size = 320,
  className = '',
  burstKey: externalKey = 0,
  listen = true,
  interactive = true,
}) {
  const { is3DOn } = useEffects();
  const { playClink } = useSound();
  const [supported, setSupported] = useState(false);
  const [failed, setFailed] = useState(false);
  const [localKey, setLocalKey] = useState(0);
  const [eventKey, setEventKey] = useState(0);
  const stage = useRef(null);
  const look = useRef({ x: 0, y: 0 });
  const burstKey = externalKey + localKey + eventKey;
  const use3D = is3DOn && supported && !failed;

  useEffect(() => {
    setSupported(hasWebGL2());
  }, []);

  // Listen for coin moments from other parts of the page.
  useEffect(() => {
    if (!listen) return undefined;
    return onCoinPop(() => setEventKey((key) => key + 1));
  }, [listen]);

  useEffect(() => {
    if (!interactive && !use3D) return undefined;
    const onMove = (event) => {
      const element = stage.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const range = Math.max(260, rect.width * 1.6);
      look.current.x = Math.max(-1, Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / range));
      look.current.y = Math.max(-1, Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / range));
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [interactive, use3D]);

  function flip() {
    if (!interactive) return;
    setLocalKey((key) => key + 1);
    playClink();
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      flip();
    }
  }

  return (
    <div className={`bright-coin ${className}`.trim()} style={{ '--coin-size': `${size}px` }}>
      <div
        ref={stage}
        className={`bright-coin-stage ${interactive ? 'is-interactive' : ''}`}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-label={interactive ? 'Bright penny coin. Press to flip.' : undefined}
        onClick={flip}
        onKeyDown={interactive ? handleKeyDown : undefined}
      >
        {use3D ? (
          <SceneBoundary onFail={() => setFailed(true)}>
            <Canvas
              flat
              dpr={[1, 1.75]}
              camera={{ position: [0, 0, 6], fov: 32 }}
              gl={{ alpha: true, antialias: true }}
              style={{ pointerEvents: 'none' }}
              onCreated={({ gl }) => {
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
              <ambientLight intensity={0.65} />
              <directionalLight position={[4, 5, 6]} intensity={3} color="#fff3df" />
              <directionalLight position={[-5, 2, 3]} intensity={1.6} color="#ffcf9e" />
              <pointLight position={[0, -3, 4]} intensity={1.4} color="#ffe6bd" />
              <Environment resolution={128} frames={1}>
                <Lightformer form="rect" intensity={3} color="#fff6e8" position={[0, 3, 4]} scale={[8, 3, 1]} />
                <Lightformer form="circle" intensity={2.4} color="#ffd9a0" position={[-4, 1, 3]} scale={3} />
                <Lightformer form="circle" intensity={2} color="#ffb38a" position={[4, -1, 3]} scale={3} />
                <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[0, -2, 4]} scale={4} />
              </Environment>
              <Coin spinning={is3DOn} burstKey={burstKey} look={look} />
            </Canvas>
          </SceneBoundary>
        ) : (
          <FlatCoin />
        )}
        {burstKey > 0 && <span key={burstKey} className="coin-burst" aria-hidden="true" />}
      </div>
    </div>
  );
}
