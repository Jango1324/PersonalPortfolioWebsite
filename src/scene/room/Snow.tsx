import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instance, Instances } from '@react-three/drei';
import type { PositionMesh } from '@react-three/drei';
import { prefersReducedMotion } from '../reducedMotion';
import { RIGHT_WALL_X, WINDOW_CENTER_Y, WINDOW_CENTER_Z, WINDOW_WIDTH, WINDOW_HEIGHT } from './constants';

const reduced = prefersReducedMotion();
const SNOW_COUNT = 36;

/** Deterministic pseudo-noise (no Math.random) so seed generation stays pure for React's render rules. */
function hashNoise(i: number): number {
  const x = Math.sin(i * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Slowly falling snow, instanced, visible only outside the window glass — CLAUDE.md §3. */
export default function Snow() {
  const refs = useRef<(PositionMesh | null)[]>([]);
  const seeds = useMemo(
    () =>
      Array.from({ length: SNOW_COUNT }, (_, i) => ({
        x: RIGHT_WALL_X + 0.08 + hashNoise(i) * 0.25,
        z: WINDOW_CENTER_Z - WINDOW_WIDTH / 2 + hashNoise(i + 100) * WINDOW_WIDTH,
        y0: WINDOW_CENTER_Y - WINDOW_HEIGHT / 2 + hashNoise(i + 200) * WINDOW_HEIGHT,
        speed: 0.03 + hashNoise(i + 300) * 0.03,
        drift: hashNoise(i + 400) * Math.PI * 2,
      })),
    [],
  );

  useFrame(({ clock }) => {
    if (reduced) return;
    const t = clock.getElapsedTime();
    const top = WINDOW_CENTER_Y + WINDOW_HEIGHT / 2;
    const bottom = WINDOW_CENTER_Y - WINDOW_HEIGHT / 2;
    seeds.forEach((seed, i) => {
      const obj = refs.current[i];
      if (!obj) return;
      const fallen = ((seed.y0 - t * seed.speed - bottom) % (top - bottom) + (top - bottom)) % (top - bottom);
      obj.position.set(seed.x + Math.sin(t * 0.5 + seed.drift) * 0.02, bottom + fallen, seed.z);
    });
  });

  return (
    <Instances limit={SNOW_COUNT}>
      <circleGeometry args={[0.004, 6]} />
      <meshBasicMaterial color="#ffffff" toneMapped={false} />
      {seeds.map((seed, i) => (
        <Instance
          key={i}
          ref={(el: PositionMesh | null) => {
            refs.current[i] = el;
          }}
          position={[seed.x, seed.y0, seed.z]}
        />
      ))}
    </Instances>
  );
}
