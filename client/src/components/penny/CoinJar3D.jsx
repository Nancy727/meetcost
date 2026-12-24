import { useCallback, useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { gsap } from 'gsap';
import { DoubleSide, Matrix4 } from 'three';
import { COIN, getLandingPlaces, JAR, JAR_X, MAX_COINS } from '../../penny.js';

const PLACES = getLandingPlaces();
const START_Y = 4; // Above the part of the scene that is shown.
const FALL_SECONDS = 0.55;
const MAX_GAP_SECONDS = 0.25; // Between two coins of the same batch.
const GLASS_RADIUS = JAR.radius + 0.05;

const GLOW = 0.3; // Keeps the coins bright behind the glass.

const matrix = new Matrix4();

function Coins({ coinCount, isHidden, isReduced, colours }) {
  const invalidate = useThree((state) => state.invalidate);
  const mesh = useRef(null);
  const shownCount = useRef(null); // null until the first coins are placed.
  const coins = useRef(null); // The current height of each coin, which gsap changes.
  coins.current ??= PLACES.map(({ y }) => ({ y }));

  const drawCoin = useCallback((index) => {
    const { x, z } = PLACES[index];
    mesh.current.setMatrixAt(index, matrix.makeTranslation(x, coins.current[index].y, z));
    mesh.current.instanceMatrix.needsUpdate = true;
  }, []);

  useLayoutEffect(() => {
    const isFirst = shownCount.current === null;
    // Coins earned in a hidden tab wait, and fall one after another when it is shown again.
    if (isHidden && !isFirst) return;

    const previous = shownCount.current ?? 0;
    shownCount.current = coinCount;
    mesh.current.count = coinCount;

    // The final cost can be lower than the running cost, so coins can also go away.
    gsap.killTweensOf(coins.current.slice(coinCount));

    if (isFirst || isReduced) {
      gsap.killTweensOf(coins.current);
      coins.current.forEach((coin, index) => {
        coin.y = PLACES[index].y;
        drawCoin(index);
      });
    } else {
      // A whole batch starts within a second, before the next one can arrive.
      const gap = Math.min(MAX_GAP_SECONDS, 1 / (coinCount - previous));
      for (let index = previous; index < coinCount; index += 1) {
        coins.current[index].y = START_Y;
        drawCoin(index);
        gsap.to(coins.current[index], {
          y: PLACES[index].y,
          duration: FALL_SECONDS,
          delay: (index - previous) * gap,
          ease: 'power1.in',
          onUpdate: drawCoin,
          onUpdateParams: [index],
        });
      }
    }
    invalidate();
  }, [coinCount, isHidden, isReduced, drawCoin, invalidate]);

  // Only on leaving. A new coin must not stop the ones still falling.
  useLayoutEffect(() => {
    const falling = coins.current;
    return () => gsap.killTweensOf(falling);
  }, []);

  return (
    // three measures the coins only once, so it could wrongly treat moving ones as out of view.
    <instancedMesh ref={mesh} args={[undefined, undefined, MAX_COINS]} frustumCulled={false}>
      <cylinderGeometry args={[COIN.radius, COIN.radius, COIN.thickness, 32]} />
      {/* A cylinder has three materials: the edge, the top and the bottom. */}
      <meshStandardMaterial
        attach="material-0"
        color={colours.darkGold}
        emissive={colours.darkGold}
        emissiveIntensity={GLOW}
        roughness={0.5}
      />
      {['material-1', 'material-2'].map((slot) => (
        <meshStandardMaterial
          key={slot}
          attach={slot}
          color={colours.gold}
          emissive={colours.gold}
          emissiveIntensity={GLOW}
          roughness={0.4}
        />
      ))}
    </instancedMesh>
  );
}

function Jar({ colours }) {
  return (
    <>
      <mesh position-y={JAR.height / 2}>
        <cylinderGeometry args={[GLASS_RADIUS, GLASS_RADIUS, JAR.height, 48, 1, true]} />
        <meshStandardMaterial
          color={colours.paleMint}
          transparent
          opacity={0.16}
          depthWrite={false}
          side={DoubleSide}
          roughness={0.1}
        />
      </mesh>
      <mesh position-y={-0.03}>
        <cylinderGeometry args={[GLASS_RADIUS, GLASS_RADIUS, 0.05, 48]} />
        <meshStandardMaterial color={colours.paleMint} />
      </mesh>
      <mesh position-y={JAR.height} rotation-x={Math.PI / 2}>
        <torusGeometry args={[GLASS_RADIUS + 0.01, 0.06, 12, 64]} />
        <meshStandardMaterial color={colours.paleMint} />
      </mesh>
    </>
  );
}

export default function CoinJar3D({ coinCount, isHidden, isReduced, colours }) {
  return (
    <group position-x={JAR_X}>
      <Coins
        coinCount={coinCount}
        isHidden={isHidden}
        isReduced={isReduced}
        colours={colours}
      />
      <Jar colours={colours} />
    </group>
  );
}
