import { useEffect, useRef } from 'react';
import type { Object3D, SpotLight } from 'three';
import { remap01 } from './caseOpen';

/** Centred roughly over `INTERIOR_CAMERA_TARGET` (sceneConstants.ts) — the cavity's own centre
 * (CLAUDE.md §3 "Open it up path"), not the wider idle-rim framing `Lighting.tsx` is tuned for. */
const FILL_POSITION: [number, number, number] = [-0.2, 0.5, 0.35];
const FILL_TARGET: [number, number, number] = [-0.267, 0.23, 0.065];
const FILL_SECONDARY_POSITION: [number, number, number] = [-0.45, 0.15, 0.2];
/** The lighting transition takes roughly the first ~0.6 of the shared `caseOpen` progress, so
 * it's settled by the time the door finishes swinging open and the camera pushes in. */
const TRANSITION_WINDOW: [number, number] = [0, 0.6];

interface InteriorLightingProps {
  /** 0 → idle, 1 → case fully open. */
  caseOpen: number;
}

/** Phase 2h polish: the interior was overexposed (case walls blowing out to pure white, the PSU
 * reading as if it glowed) — cut to ~40% of the Phase 6 intensity so the cavity stays a soft
 * cool-white wash rather than a hot wash, now that the walls themselves are a mid-grey steel
 * (Tower.tsx) rather than the cream exterior plastic reflecting most of the light back. The warm
 * "rim from outside" comes for free from `Lighting.tsx`'s own `idleFactor` (the idle key/rim never
 * fully fade to zero as the case opens — 15% remains), not a light defined here. */
const INTENSITY_SCALE = 0.4;

/**
 * Soft, cool-white interior fill that fades up over the open cavity as the
 * idle recipe (`Lighting.tsx`) dims — CLAUDE.md §3 "Open it up path" (Phase
 * 6): "everything readable, no harsh spots". Reverses automatically on
 * "Close it up" since it's driven by the same `caseOpen` scalar the rest of
 * the door-opening sequence uses.
 *
 * A very wide-angle, high-penumbra `SpotLight` rather than a
 * `RectAreaLight`: an earlier version of this light (the old "inspection
 * table" softbox) used `RectAreaLight` and dropped the view to ~7fps the
 * moment it became visible — a `SpotLight` reproduces the same soft wash
 * far more cheaply.
 */
export default function InteriorLighting({ caseOpen }: InteriorLightingProps) {
  const fillRef = useRef<SpotLight>(null);
  const fillTargetRef = useRef<Object3D>(null);

  useEffect(() => {
    if (fillRef.current && fillTargetRef.current) {
      fillRef.current.target = fillTargetRef.current;
    }
  }, []);

  const t = remap01(caseOpen, TRANSITION_WINDOW[0], TRANSITION_WINDOW[1]);

  return (
    <group visible={t > 0.001}>
      <spotLight
        ref={fillRef}
        position={FILL_POSITION}
        angle={1.0}
        penumbra={1}
        intensity={t * 3.2 * INTENSITY_SCALE}
        distance={1.4}
        decay={1.2}
        color="#e8f1ff"
      />
      <object3D ref={fillTargetRef} position={FILL_TARGET} />
      {/* A second, gentler fill from the opposite side so the far (−X) wall and the parts
          nearest it don't read as a flat silhouette against the first light. */}
      <pointLight
        position={FILL_SECONDARY_POSITION}
        intensity={t * 0.5 * INTENSITY_SCALE}
        distance={1.0}
        decay={1.6}
        color="#dbe8ff"
      />
    </group>
  );
}
