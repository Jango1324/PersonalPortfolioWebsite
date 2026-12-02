import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Instance, Instances, MeshReflectorMaterial } from '@react-three/drei';
import { CanvasTexture, type Object3D } from 'three';
import { VOID_FLOOR_Y } from './sceneConstants';
import { prefersReducedMotion } from './reducedMotion';

const FLOOR_RADIUS = 1.9;
const MOTE_COUNT = 14;

/** Deterministic pseudo-noise (no Math.random) so mote placement stays pure for React's render rules. */
function hash(i: number, seed: number): number {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * A static radial-gradient alpha mask so the reflective floor melts into
 * the black void within ~1.5m of the PC instead of showing a hard circular
 * edge — CLAUDE.md §3 "The void".
 */
function useRadialFadeTexture(): CanvasTexture {
  return useMemo(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.5, 'rgba(255,255,255,0.65)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
    }
    const texture = new CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);
}

/** Glossy floor directly under the PC — blurred, dim reflection, radial alpha fade. */
function ReflectiveFloor() {
  const fade = useRadialFadeTexture();
  return (
    <mesh position={[0, VOID_FLOOR_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[FLOOR_RADIUS, 64]} />
      <MeshReflectorMaterial
        blur={[80, 32]}
        resolution={512}
        mixBlur={0.5}
        mixStrength={18}
        roughness={0.45}
        depthScale={1}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#0a0a09"
        metalness={0.35}
        mirror={0.4}
        transparent
        alphaMap={fade}
      />
    </mesh>
  );
}

/** Contact shadow blob under the PC — grows/sharpens as it nears the floor during the entrance. */
function PcContactShadow({ progress }: { progress: number }) {
  const opacity = 0.16 + progress * 0.44;
  const blur = 3.2 - progress * 1.4;
  return (
    <ContactShadows
      position={[0, VOID_FLOOR_Y + 0.001, 0]}
      opacity={opacity}
      blur={blur}
      far={0.55}
      scale={1.3}
      resolution={256}
      color="#000000"
      // Re-bakes every frame only through the entrance descent (so it can genuinely
      // grow/sharpen as the PC nears the floor); the idle bob afterwards is too small
      // (±1cm) to need a live shadow, and re-rendering the whole scene into this
      // render target every frame is one of the costliest things in the budget
      // (CLAUDE.md §3 "<120 draw calls").
      frames={180}
    />
  );
}

/** A few slow dust motes drifting through the key light's beam — off under reduced motion. */
function DustMotes() {
  const reduced = prefersReducedMotion();
  const refs = useRef<(Object3D | null)[]>([]);
  const seeds = useMemo(
    () =>
      Array.from({ length: MOTE_COUNT }, (_, i) => ({
        x: -0.35 + hash(i, 1) * 0.7,
        y: 0.15 + hash(i, 2) * 0.8,
        z: -0.05 + hash(i, 3) * 0.55,
        speed: 0.05 + hash(i, 4) * 0.06,
        phase: hash(i, 5) * Math.PI * 2,
        drift: 0.03 + hash(i, 6) * 0.03,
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
      <sphereGeometry args={[0.0018, 6, 6]} />
      <meshBasicMaterial color="#fff3d8" transparent opacity={0.35} toneMapped={false} />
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
 * The black stage the PC floats above — CLAUDE.md §3 "The void": a glossy
 * reflective floor far below the PC's feet, a contact shadow that sharpens
 * as the PC settles during the entrance, and a handful of dust motes.
 */
export default function Void({ shadowProgress }: { shadowProgress: number }) {
  return (
    <>
      <ReflectiveFloor />
      <PcContactShadow progress={shadowProgress} />
      <DustMotes />
    </>
  );
}
