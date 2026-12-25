import { Component, useCallback, useEffect, useId, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import { CanvasTexture } from 'three';
import { getBuddyTips, LEVEL_LABELS } from '../costMood.js';
import { useEffects } from '../EffectsContext.jsx';
import { hasWebGL2 } from '../webgl.js';

function makeSoftTexture() {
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
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.4)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

// The colours only describe the display mood. They are kept next to the model.
const MOODS = {
  low: { glow: '#9CC49F', tip: '#7CA982', body: '#F8DEC9', cheek: 0.58, power: 1 },
  moderate: { glow: '#F0C27B', tip: '#E6A15C', body: '#F9D8BC', cheek: 0.72, power: 1.5 },
  high: { glow: '#F0A18E', tip: '#D96B52', body: '#F8D2C2', cheek: 0.95, power: 2.4 },
};

const SIDES = [-1, 1];

function Mouth({ level }) {
  if (level === 'high') {
    const arc = Math.PI * 0.8;
    return (
      <mesh position={[0, -0.16, 0.15]} rotation-z={Math.PI / 2 - arc / 2}>
        <torusGeometry args={[0.12, 0.024, 8, 24, arc]} />
        <meshStandardMaterial color="#4A3B31" roughness={0.5} />
      </mesh>
    );
  }
  const arc = Math.PI * (level === 'moderate' ? 0.55 : 0.95);
  return (
    <mesh position={[0, -0.1, 0.15]} rotation-z={1.5 * Math.PI - arc / 2}>
      <torusGeometry args={[0.13, 0.024, 8, 24, arc]} />
      <meshStandardMaterial color="#4A3B31" roughness={0.5} />
    </mesh>
  );
}

function Eye({ eyeRef }) {
  return (
    <group ref={eyeRef}>
      <mesh scale={[1, 1, 0.55]}>
        <sphereGeometry args={[0.085, 24, 18]} />
        <meshStandardMaterial color="#2C2520" roughness={0.25} />
      </mesh>
      <mesh position={[0.028, 0.032, 0.042]}>
        <sphereGeometry args={[0.024, 12, 10]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
    </group>
  );
}

// The 3D mascot. `bounceKey` changes on each click or hover to start a bounce.
function Mascot({ level, bounceKey, look }) {
  const mood = MOODS[level];
  const whole = useRef(null);
  const face = useRef(null);
  const eyeLeft = useRef(null);
  const eyeRight = useRef(null);
  const glow = useRef(null);
  const tip = useRef(null);
  const armLeft = useRef(null);
  const armRight = useRef(null);
  const blink = useRef({ next: 2.4, until: 0 });
  const bounce = useRef({ start: -10, key: bounceKey });
  const [texture] = useState(makeSoftTexture);

  // The glow texture is made outside the scene, so free it on leaving.
  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const step = Math.min(delta, 0.05);

    if (bounce.current.key !== bounceKey) {
      bounce.current.key = bounceKey;
      bounce.current.start = time;
    }

    // Squash-and-stretch on click or hover.
    const bounceTime = time - bounce.current.start;
    let stretch = 0;
    if (bounceTime >= 0 && bounceTime < 0.6) {
      const part = bounceTime / 0.6;
      stretch = Math.sin(part * Math.PI * 2.2) * (1 - part) * 0.22;
    }

    const node = whole.current;
    if (node) {
      const breathe = level === 'high' ? Math.sin(time * 6) * 0.02 : Math.sin(time * 1.8) * 0.015;
      const scaleY = 1 + stretch + breathe;
      const scaleSide = 1 - stretch * 0.55 - breathe * 0.5;
      node.scale.set(scaleSide, scaleY, scaleSide);

      const tilt =
        level === 'moderate'
          ? 0.14 + Math.sin(time * 1.1) * 0.05
          : level === 'high'
            ? Math.sin(time * 3.5) * 0.035
            : Math.sin(time * 0.8) * 0.025;
      const ease = Math.min(1, step * 4);
      node.rotation.z += (tilt - node.rotation.z) * ease;
      node.rotation.y += (-look.current.x * 0.28 - node.rotation.y) * Math.min(1, step * 3);
      node.rotation.x += (look.current.y * 0.12 - node.rotation.x) * Math.min(1, step * 3);
      node.position.y = Math.sin(time * 1.5) * 0.045;
    }

    // The face follows the pointer gently.
    if (face.current) {
      const follow = Math.min(1, step * 5);
      face.current.position.x += (look.current.x * 0.12 - face.current.position.x) * follow;
      face.current.position.y += (-look.current.y * 0.06 - face.current.position.y) * follow;
    }

    // Blink every few seconds.
    if (time > blink.current.next && time > blink.current.until) {
      blink.current.until = time + 0.16;
      blink.current.next = time + 2.6 + Math.random() * 1.8;
    }
    const eyeScale = time < blink.current.until ? 0.12 : 1;
    for (const eye of [eyeLeft.current, eyeRight.current]) {
      if (eye) eye.scale.y += (eyeScale - eye.scale.y) * Math.min(1, step * 22);
    }

    // A soft glow and antenna light that pulse with the mood.
    const pulse = 0.5 + 0.5 * Math.sin(time * (1.4 + mood.power * 1.6));
    if (glow.current) {
      glow.current.material.opacity = 0.16 + pulse * 0.14 + (level === 'high' ? 0.08 : 0);
      const size = 3.2 + pulse * 0.28;
      glow.current.scale.set(size, size, 1);
    }
    if (tip.current) tip.current.scale.setScalar(1 + pulse * 0.18);

    const sway = Math.sin(time * 1.4) * (level === 'high' ? 0.35 : 0.12);
    if (armLeft.current) armLeft.current.rotation.z = 0.5 + sway;
    if (armRight.current) armRight.current.rotation.z = -0.5 - sway;
  });

  return (
    <group>
      <sprite ref={glow} position={[0, 0.05, -0.85]} scale={[3.4, 3.4, 1]}>
        <spriteMaterial map={texture} color={mood.glow} transparent opacity={0.3} depthWrite={false} />
      </sprite>

      <Float speed={1.5} rotationIntensity={0.07} floatIntensity={0.22}>
        <group ref={whole}>
          {/* Little feet */}
          {SIDES.map((side) => (
            <mesh key={side} position={[side * 0.3, -0.78, 0.12]} scale={[1, 0.7, 1.1]}>
              <sphereGeometry args={[0.17, 24, 16]} />
              <meshStandardMaterial color="#EBC3A8" roughness={0.85} />
            </mesh>
          ))}

          {/* Antenna with a glowing tip */}
          <mesh position={[0, 1.02, 0]}>
            <cylinderGeometry args={[0.025, 0.032, 0.32, 12]} />
            <meshStandardMaterial color="#E3B596" roughness={0.7} />
          </mesh>
          <mesh ref={tip} position={[0, 1.22, 0]}>
            <sphereGeometry args={[0.085, 20, 16]} />
            <meshStandardMaterial
              color={mood.tip}
              emissive={mood.tip}
              emissiveIntensity={0.9}
              roughness={0.3}
            />
          </mesh>

          {/* Matte clay body */}
          <mesh scale={[1, 0.96, 0.92]}>
            <sphereGeometry args={[0.86, 48, 36]} />
            <meshStandardMaterial
              color={mood.body}
              roughness={0.82}
              metalness={0}
              emissive={mood.glow}
              emissiveIntensity={level === 'moderate' ? 0.12 : level === 'high' ? 0.16 : 0.05}
            />
          </mesh>

          {/* Stubby arms */}
          <group ref={armLeft} position={[-0.82, -0.1, 0.05]} rotation-z={0.5}>
            <mesh position={[0, -0.18, 0]}>
              <capsuleGeometry args={[0.075, 0.2, 6, 14]} />
              <meshStandardMaterial color="#F1C9AE" roughness={0.85} />
            </mesh>
          </group>
          <group ref={armRight} position={[0.82, -0.1, 0.05]} rotation-z={-0.5}>
            <mesh position={[0, -0.18, 0]}>
              <capsuleGeometry args={[0.075, 0.2, 6, 14]} />
              <meshStandardMaterial color="#F1C9AE" roughness={0.85} />
            </mesh>
          </group>

          {/* Face */}
          <group ref={face} position={[0, 0.03, 0.74]}>
            {SIDES.map((side) => (
              <group key={side} position={[side * 0.27, 0.14, 0.12]}>
                <Eye eyeRef={side === -1 ? eyeLeft : eyeRight} />
              </group>
            ))}

            {SIDES.map((side) => (
              <mesh
                key={side}
                position={[side * 0.52, -0.08, 0.03]}
                scale={[1, 0.72, 0.3]}
              >
                <sphereGeometry args={[0.095, 24, 16]} />
                <meshStandardMaterial
                  color="#EE9C8B"
                  roughness={0.9}
                  transparent
                  opacity={mood.cheek}
                />
              </mesh>
            ))}

            {SIDES.map((side) => {
              const isCuriousBrow = level === 'moderate' && side === -1;
              const lift = level === 'high' ? 0.05 : isCuriousBrow ? 0.07 : 0;
              const angle = level === 'high' ? -side * 0.38 : isCuriousBrow ? 0.1 : 0;
              return (
                <group
                  key={side}
                  position={[side * 0.27, 0.38 + lift, 0.05]}
                  rotation-z={angle}
                >
                  <mesh rotation-z={Math.PI / 2}>
                    <capsuleGeometry args={[0.026, 0.16, 4, 10]} />
                    <meshStandardMaterial color="#4A3B31" roughness={0.6} />
                  </mesh>
                </group>
              );
            })}

            <Mouth level={level} />
          </group>
        </group>
      </Float>
    </group>
  );
}

// The flat drawing, shown before 3D starts, when 3D fails, or when 3D is paused.
function FlatBuddy({ level }) {
  const worried = level === 'high';
  const curious = level === 'moderate';
  const tipColour = MOODS[level].tip;
  return (
    <svg
      className={`buddy-flat buddy-flat-${level}`}
      viewBox="0 0 120 128"
      aria-hidden="true"
    >
      <ellipse cx="60" cy="114" rx="28" ry="5" fill="rgba(90, 65, 45, 0.12)" />
      <line x1="60" y1="24" x2="60" y2="12" stroke="#E3B596" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="11" r="5.5" fill={tipColour} />
      <ellipse cx="33" cy="107" rx="11" ry="6" fill="#EBC3A8" />
      <ellipse cx="87" cy="107" rx="11" ry="6" fill="#EBC3A8" />
      <g transform={curious ? 'rotate(5 60 66)' : undefined}>
        <ellipse cx="60" cy="68" rx="42" ry="40" fill={worried ? '#F8D2C2' : '#F8DEC9'} />
        <ellipse cx="14" cy="72" rx="7" ry="12" fill="#F1C9AE" transform="rotate(22 14 72)" />
        <ellipse cx="106" cy="72" rx="7" ry="12" fill="#F1C9AE" transform="rotate(-22 106 72)" />

        <circle cx="46" cy="64" r="5.6" fill="#2C2520" />
        <circle cx="74" cy="64" r="5.6" fill="#2C2520" />
        <circle cx="47.8" cy="62" r="1.6" fill="#FFFFFF" />
        <circle cx="75.8" cy="62" r="1.6" fill="#FFFFFF" />

        <ellipse cx="34" cy="74" rx="6.5" ry="4" fill="#EE9C8B" opacity={MOODS[level].cheek} />
        <ellipse cx="86" cy="74" rx="6.5" ry="4" fill="#EE9C8B" opacity={MOODS[level].cheek} />

        <g stroke="#4A3B31" strokeWidth="2.6" strokeLinecap="round">
          <line
            x1="40"
            y1={worried ? 54 : curious ? 52 : 55}
            x2="52"
            y2={worried ? 52 : 53}
            transform={worried ? 'rotate(14 46 53)' : undefined}
          />
          <line
            x1="68"
            y1={worried ? 52 : 53}
            x2="80"
            y2={worried ? 54 : curious ? 52 : 55}
            transform={worried ? 'rotate(-14 74 53)' : undefined}
          />
        </g>

        {worried ? (
          <path
            d="M51 85 Q60 78 69 85"
            fill="none"
            stroke="#4A3B31"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M52 82 Q60 88 68 82"
            fill="none"
            stroke="#4A3B31"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}
      </g>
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

// Cost Buddy: a friendly clay orb that reacts to the cost of a meeting or a week.
// level: 'low' | 'moderate' | 'high'
// size: width and height in pixels
export default function CostBuddy3D({ level = 'low', size = 132, className = '' }) {
  const { is3DOn } = useEffects();
  const [supported, setSupported] = useState(false);
  const [failed, setFailed] = useState(false);
  const [bounceKey, setBounceKey] = useState(0);
  const [tip, setTip] = useState(null);
  const tipIndex = useRef(0);
  const hideTimer = useRef(null);
  const look = useRef({ x: 0, y: 0 });
  const stage = useRef(null);
  const tipId = useId();

  const safeLevel = MOODS[level] ? level : 'low';
  const tips = getBuddyTips(safeLevel);
  const use3D = is3DOn && supported && !failed;

  useEffect(() => {
    setSupported(hasWebGL2());
  }, []);

  // Hide a tip that was written for another mood.
  useEffect(() => {
    setTip(null);
  }, [safeLevel]);

  useEffect(() => () => clearTimeout(hideTimer.current), []);

  // The character looks gently toward the pointer, using its own position.
  useEffect(() => {
    if (!use3D) return undefined;
    const onMove = (event) => {
      const element = stage.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const centreX = rect.left + rect.width / 2;
      const centreY = rect.top + rect.height / 2;
      const range = Math.max(220, rect.width * 2.4);
      look.current.x = Math.max(-1, Math.min(1, (event.clientX - centreX) / range));
      look.current.y = Math.max(-1, Math.min(1, (event.clientY - centreY) / range));
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [use3D]);

  const showTip = useCallback(() => {
    setTip(tips[tipIndex.current % tips.length]);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setTip(null), 3400);
  }, [tips]);

  const bounce = useCallback(() => {
    setBounceKey((key) => key + 1);
  }, []);

  function handleEnter() {
    bounce();
    showTip();
  }

  function handleLeave() {
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setTip(null), 500);
  }

  function handleClick() {
    tipIndex.current += 1;
    bounce();
    showTip();
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleClick();
    }
  }

  return (
    <div
      className={`cost-buddy cost-buddy-${safeLevel} ${className}`.trim()}
      style={{ '--buddy-size': `${size}px` }}
    >
      <div
        ref={stage}
        className="cost-buddy-stage"
        role="button"
        tabIndex={0}
        aria-label={`Cost Buddy is ${LEVEL_LABELS[safeLevel].toLowerCase()}. Press to say hello.`}
        aria-describedby={tip ? tipId : undefined}
        onClick={handleClick}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={showTip}
        onBlur={() => setTip(null)}
        onKeyDown={handleKeyDown}
      >
        {use3D ? (
          <SceneBoundary onFail={() => setFailed(true)}>
            <Canvas
              flat
              dpr={[1, 2]}
              camera={{ position: [0, 0.08, 4.8], fov: 35 }}
              gl={{ alpha: true, antialias: true }}
              style={{ pointerEvents: 'none' }}
              onCreated={({ gl }) => {
                // If the browser takes the 3D context away, show the flat buddy.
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
              <ambientLight intensity={1.25} />
              <directionalLight position={[2.5, 4, 5]} intensity={2} color="#FFF4E6" />
              <directionalLight
                position={[-3, -1, 2]}
                intensity={0.5}
                color={MOODS[safeLevel].glow}
              />
              <Mascot level={safeLevel} bounceKey={bounceKey} look={look} />
            </Canvas>
          </SceneBoundary>
        ) : (
          <FlatBuddy level={safeLevel} />
        )}
      </div>

      <AnimatePresence>
        {tip && (
          <motion.div
            key={tip}
            id={tipId}
            className="buddy-tip"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 8, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
          >
            {tip}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
