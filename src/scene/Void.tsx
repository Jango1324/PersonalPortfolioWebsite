import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instance, Instances } from '@react-three/drei';
import type { Object3D } from 'three';
import { prefersReducedMotion } from './reducedMotion';

const MOTE_COUNT = 10;

/** Deterministic pseudo-noise (no Math.random) so mote placement stays pure for React's render rules. */
function hash(i: number, seed: number): number {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * A few slow dust motes drifting inside the key light's beam only — the key
 * now comes from directly above the PC (CLAUDE.md §3.5 "top spotlight +
 * rim"), so the motes sit in a narrow column above it rather than the wider
 * spread used for the old front-left spotlight. Off under reduced motion.
 */
function DustMotes() {
  const reduced = prefersReducedMotion();
  const refs = useRef<(Object3D | null)[]>([]);
  const seeds = useMemo(
    () =>
      Array.from({ length: MOTE_COUNT }, (_, i) => ({
        x: -0.18 + hash(i, 1) * 0.36,
        y: 0.5 + hash(i, 2) * 0.9,
        z: -0.12 + hash(i, 3) * 0.3,
        speed: 0.05 + hash(i, 4) * 0.06,
        phase: hash(i, 5) * Math.PI * 2,
        drift: 0.025 + hash(i, 6) * 0.025,
      })),
    [],
  );

  useFrame(({ clock }) => {
    if (reduced) return;
    const t = clock.getElapsedTime();
    seeds.forEach((s, i) => {
      const obj = refs.current[i];
      if (!obj) return;
      obj.position.set(
        s.x + Math.sin(t * s.speed + s.phase) * s.drift,
        s.y + Math.sin(t * s.speed * 0.6 + s.phase * 1.3) * s.drift * 1.6,
        s.z + Math.cos(t * s.speed * 0.8 + s.phase) * s.drift,
      );
    });
  });

  if (reduced) return null;

  return (
    <Instances limit={MOTE_COUNT}>
      <sphereGeometry args={[0.0016, 6, 6]} />
      <meshBasicMaterial color="#fff3d8" transparent opacity={0.3} toneMapped={false} />
      {seeds.map((s, i) => (
        <Instance
          key={i}
          ref={(el: Object3D | null) => {
            refs.current[i] = el;
          }}
          position={[s.x, s.y, s.z]}
        />
      ))}
    </Instances>
  );
}

/**
 * The full void — CLAUDE.md §3 "The full void": pure `#000`, no floor, no
 * ground plane, no contact shadow. Nothing here but a handful of dust motes
 * inside the key light's beam. (The reflective-floor/contact-shadow stage
 * from Phases 2b-2d is removed, not hidden.)
 */
export default function Void() {
  return <DustMotes />;
}
