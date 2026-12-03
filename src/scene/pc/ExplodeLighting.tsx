import { useEffect, useRef } from 'react';
import type { Object3D, SpotLight } from 'three';
import { remap01 } from './explodeConstants';

/** Centred roughly over `EXPLODE_CAMERA_TARGET` (sceneConstants.ts) — the exploded assembly's
 * own centre (CLAUDE.md §3 "Open it up path") — not the wider spread the idle rims in
 * `Lighting.tsx` are tuned for. */
const SOFTBOX_POSITION: [number, number, number] = [-0.3, 0.85, 0.3];
const SOFTBOX_TARGET: [number, number, number] = [-0.3, 0.2, -0.05];
const EXPLODE_RIM_LEFT: [number, number, number] = [-0.7, 0.4, -0.35];
const EXPLODE_RIM_RIGHT: [number, number, number] = [0.15, 0.4, -0.35];
/** The lighting transition takes roughly the first ~1s of the shared ~1.6s explode tween. */
const TRANSITION_WINDOW: [number, number] = [0, 0.6];

interface ExplodeLightingProps {
  /** 0 → idle, 1 → fully exploded. */
  explode: number;
}

/**
 * The "inspection-table" lighting that fades up over the exploded teardown
 * view as the idle recipe (`Lighting.tsx`) dims — CLAUDE.md §3 "Open it up
 * path" (Phase 2f): a large soft overhead "softbox" plus a couple of crisp
 * cool rims sized for the tighter, compact assembly. Reverses automatically
 * on Reassemble since it's driven by the same `explode` scalar the rest of
 * the teardown uses.
 *
 * The softbox is a very wide-angle, high-penumbra `SpotLight` rather than a
 * `RectAreaLight`: an early version used `RectAreaLight` (with
 * `RectAreaLightUniformsLib.init()`), which dropped the exploded view to
 * ~7fps and stalled the explode tween (GSAP itself was fine — it was the
 * renderer that fell behind real time) the moment `explode` crossed into
 * its visible range. A single extra area light shouldn't be *that*
 * expensive; a `SpotLight` reproduces the same soft top-down wash far more
 * cheaply and sidesteps whatever the actual cost was, without spending
 * more of the budget chasing it down.
 */
export default function ExplodeLighting({ explode }: ExplodeLightingProps) {
  const softboxRef = useRef<SpotLight>(null);
  const softboxTargetRef = useRef<Object3D>(null);

  useEffect(() => {
    if (softboxRef.current && softboxTargetRef.current) {
      softboxRef.current.target = softboxTargetRef.current;
    }
  }, []);

  const t = remap01(explode, TRANSITION_WINDOW[0], TRANSITION_WINDOW[1]);

  return (
    <group visible={t > 0.001}>
      <spotLight
        ref={softboxRef}
        position={SOFTBOX_POSITION}
        angle={0.9}
        penumbra={1}
        intensity={t * 4.5}
        distance={1.6}
        decay={1.2}
        color="#f5f1ea"
      />
      <object3D ref={softboxTargetRef} position={SOFTBOX_TARGET} />
      <pointLight position={EXPLODE_RIM_LEFT} intensity={t * 0.6} distance={1.2} decay={1.8} color="#dbe8ff" />
      <pointLight position={EXPLODE_RIM_RIGHT} intensity={t * 0.9} distance={1.2} decay={1.8} color="#dbe8ff" />
    </group>
  );
}
