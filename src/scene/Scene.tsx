import { Suspense, lazy } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { AgXToneMapping } from 'three';
import { theme } from '../app/theme';
import { useAppStore } from '../state/store';
import CameraRig from './CameraRig';
import { CAMERA_BASE_POSITION, CAMERA_FOV_DEG } from './sceneConstants';
import Lighting from './Lighting';
import InteriorLighting from './pc/InteriorLighting';
import PC from './pc/PC';
import { usePcEntrance, usePcIdle } from './IntroCamera';
import { useModeTransforms } from './pc/modeTransforms';
import { useInteriorKeyboardNav } from './pc/useInteriorKeyboardNav';
import BiosOverlay from './BiosOverlay';
import { isDebugMode } from './debugFlag';

// Debug-only perf HUD (draw calls / triangles) — never touches the main bundle.
const Perf = lazy(() => import('r3f-perf').then((m) => ({ default: m.Perf })));

/**
 * Orchestrates the floating-PC composition: the entrance/idle motion hook
 * (usePcEntrance/usePcIdle, IntroCamera.ts) owns the PC group's transform
 * directly every frame; `useModeTransforms` owns the facing/power/caseOpen/
 * focus scalars every later transition derives from — CLAUDE.md §3/§4.
 */
function VoidStage() {
  const mode = useAppStore((s) => s.mode);
  const focusedPart = useAppStore((s) => s.focusedPart);
  const hoveredChoiceSide = useAppStore((s) => s.hoveredChoiceSide);
  const { pcGroupRef, keyIntensity, rimIntensity, playingRef } = usePcEntrance();
  const { facing, power, caseOpen, focusT } = useModeTransforms();
  usePcIdle(pcGroupRef, playingRef, mode, facing, hoveredChoiceSide);

  const interactive = mode === 'open';
  useInteriorKeyboardNav(interactive);

  return (
    <>
      <CameraRig
        power={power}
        caseOpen={caseOpen}
        focusT={focusT}
        focusedPart={focusedPart}
        orbitEnabled={interactive}
      />
      <Lighting keyIntensity={keyIntensity} rimIntensity={rimIntensity} caseOpen={caseOpen} />
      <InteriorLighting caseOpen={caseOpen} />
      <group ref={pcGroupRef}>
        <PC power={power} caseOpen={caseOpen} interactive={interactive} />
      </group>
    </>
  );
}

/**
 * The 3D void scene — lazy-loaded from Landing via React.lazy so
 * three/@react-three/fiber/drei stay out of the main bundle. Scale is
 * 1 unit = 1 real metre (CLAUDE.md §3), so the PC is built at true size;
 * the full void itself has no scale beyond that — nothing but the PC and
 * the light that hits it (CLAUDE.md §3 "The full void").
 */
export default function Scene() {
  const debug = isDebugMode();

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        shadows="variance"
        dpr={[1, 1.75]}
        camera={{ position: CAMERA_BASE_POSITION, fov: CAMERA_FOV_DEG, near: 0.02, far: 10 }}
        gl={{ antialias: true, toneMapping: AgXToneMapping, toneMappingExposure: 1.6 }}
      >
        {/* Pure #000 — CLAUDE.md §3 "The full void". No fog, no ground plane, no coloured
            ambient wash: colour comes only from the PC's own emissive details. */}
        <color attach="background" args={[theme.voidBg]} />
        {/* A hair of ambient reflection on plastic/glass, kept very low per the "no fill"
            lighting recipe. Poly Haven's "Dikhololo Night" HDRI (CC0) via drei's "night"
            preset — see src/data/credits.ts */}
        <Environment preset="night" environmentIntensity={0.04} />
        <VoidStage />
        {debug && (
          <Suspense fallback={null}>
            <Perf position="top-left" />
          </Suspense>
        )}
        <EffectComposer>
          {/* Scoped to LEDs/screen-glow only by a high luminance threshold rather than a
              general pass, so the key-lit cream plastic doesn't bloom and wash out its
              colour (CLAUDE.md §3.5 "bloom is scoped to LEDs only"). */}
          <Bloom intensity={0.35} luminanceThreshold={0.88} luminanceSmoothing={0.2} mipmapBlur />
          <Vignette eskil={false} offset={0.3} darkness={0.82} />
          <Noise opacity={0.016} />
        </EffectComposer>
      </Canvas>
      <BiosOverlay />
    </div>
  );
}
