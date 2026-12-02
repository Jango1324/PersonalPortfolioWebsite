import { Suspense, lazy } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { ACESFilmicToneMapping } from 'three';
import { theme } from '../app/theme';
import CameraRig from './CameraRig';
import { CAMERA_BASE_POSITION } from './sceneConstants';
import Lighting from './Lighting';
import Void from './Void';
import PC from './pc/PC';
import { usePcEntrance, usePcIdle } from './IntroCamera';
import BiosOverlay from './BiosOverlay';
import { isDebugMode } from './debugFlag';

// Debug-only perf HUD (draw calls / triangles) — never touches the main bundle.
const Perf = lazy(() => import('r3f-perf').then((m) => ({ default: m.Perf })));

/**
 * Orchestrates the floating-PC composition: the entrance/idle motion hook
 * (usePcEntrance/usePcIdle, IntroCamera.ts) owns the PC group's transform
 * directly every frame, and also drives the key/rim light intensities and
 * the contact shadow's progress that Lighting/Void receive as props —
 * CLAUDE.md §3 "a floating hero in a void".
 */
function VoidStage() {
  const { pcGroupRef, keyIntensity, rimIntensity, shadowProgress, playingRef } = usePcEntrance();
  usePcIdle(pcGroupRef, playingRef);

  return (
    <>
      <CameraRig />
      <Lighting keyIntensity={keyIntensity} rimIntensity={rimIntensity} />
      <group ref={pcGroupRef}>
        <PC />
      </group>
      <Void shadowProgress={shadowProgress} />
    </>
  );
}

/**
 * The 3D void scene — lazy-loaded from Landing via React.lazy so
 * three/@react-three/fiber/drei stay out of the main bundle. Scale is
 * 1 unit = 1 real metre (CLAUDE.md §3), so the PC is built at true size;
 * the void itself has no fixed scale beyond that.
 */
export default function Scene() {
  const debug = isDebugMode();

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        shadows="variance"
        dpr={[1, 1.75]}
        camera={{ position: CAMERA_BASE_POSITION, fov: 38, near: 0.02, far: 10 }}
        gl={{ antialias: true, toneMapping: ACESFilmicToneMapping }}
      >
        {/* Pure black cinematic void, slightly lifted off #000 — CLAUDE.md §3 "The void" */}
        <color attach="background" args={[theme.voidBg]} />
        <fog attach="fog" args={[theme.voidBg, 1.6, 3.4]} />
        {/* Dim ambient reflections on plastic/glass. Poly Haven's "Dikhololo Night" HDRI
            (CC0) via drei's "night" preset — see src/data/credits.ts */}
        <Environment preset="night" environmentIntensity={0.15} />
        <VoidStage />
        {debug && (
          <Suspense fallback={null}>
            <Perf position="top-left" />
          </Suspense>
        )}
        <EffectComposer>
          <Bloom intensity={0.35} luminanceThreshold={0.7} luminanceSmoothing={0.25} />
          <Vignette eskil={false} offset={0.25} darkness={0.85} />
          <Noise opacity={0.02} />
        </EffectComposer>
      </Canvas>
      <BiosOverlay />
    </div>
  );
}
