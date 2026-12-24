import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { DoubleSide } from 'three';

const START_Y = 1.8; // Just above Penny.

// Worked out in advance, so every burst looks the same.
const PIECES = Array.from({ length: 24 }, (_, index) => ({
  x: -1 + (index / 23) * 2,
  peak: 2.2 + ((index * 7) % 10) / 14,
  z: 0.3 + ((index * 3) % 5) / 10,
  turn: 4 + (index % 5),
}));

// One short burst, played when it appears. The pieces are invisible before and after it.
export default function Confetti({ colours }) {
  const pieces = useRef([]);
  const pieceColours = [colours.gold, colours.mint, colours.coral];

  useLayoutEffect(() => {
    const timeline = gsap.timeline({ delay: 0.3 });
    pieces.current.forEach((piece, index) => {
      const { x, peak, z, turn } = PIECES[index];
      timeline
        .set(piece, { visible: true }, 0)
        .to(piece.position, { x, z, duration: 1.4, ease: 'power1.out' }, 0)
        .to(piece.position, { y: peak, duration: 0.45, ease: 'power2.out' }, 0)
        .to(piece.position, { y: peak - 1.3, duration: 0.95, ease: 'power1.in' }, 0.45)
        .to(piece.rotation, { x: turn, z: turn, duration: 1.4, ease: 'none' }, 0)
        .to(piece.scale, { x: 0.01, y: 0.01, duration: 0.3 }, 1.1)
        .set(piece, { visible: false }, 1.4);
    });
    return () => {
      timeline.kill();
    };
  }, []);

  return PIECES.map((piece, index) => (
    <mesh
      key={piece.x}
      ref={(mesh) => {
        if (mesh) pieces.current[index] = mesh;
      }}
      position={[0, START_Y, 0.3]}
      visible={false}
    >
      <planeGeometry args={[0.09, 0.13]} />
      <meshBasicMaterial color={pieceColours[index % 3]} side={DoubleSide} />
    </mesh>
  ));
}
