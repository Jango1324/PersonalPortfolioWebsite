import { Suspense, lazy } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { AgXToneMapping } from 'three';
import { theme } from '../app/theme';
import { useAppStore } from '../state/store';
import CameraRig from './CameraRig';
import { CAMERA_BASE_POSITION } from './sceneConstants';
import Lighting from './Lighting';
import Void from './Void';
import PC from './pc/PC';
import { usePcEntrance, usePcIdle } from './IntroCamera';
import { useModeTransforms } from './pc/modeTransforms';
import BiosOverlay from './BiosOverlay';
import { isDebugMode } from './debugFlag';

// Debug-only perf HUD (draw calls / triangles) — never touches the main bundle.
const Perf = lazy(() => import('r3f-perf').then((m) => ({ default: m.Perf })));

/**
 * Orchestrates the floating-PC composition: the entrance/idle motion hook
 * (usePcEntrance/usePcIdle, IntroCamera.ts) owns the PC group's transform
 * directly every frame; `useModeTransforms` owns the facing/power/explode/
 * focus scalars every later transition derives from — CLAUDE.md §3/§4.
 */
function VoidStage() {
  const mode = useAppStore((s) => s.mode);
  const focusedPart = useAppStore((s) => s.focusedPart);
  const { pcGroupRef, keyIntensity, rimIntensity, shadowProgress, playingRef } = usePcEntrance();
  const { facing, power, explode, focusT } = useModeTransforms();
  usePcIdle(pcGroupRef, playingRef, mode, facing);

  const interactive = mode === 'exploded';

  return (
    <>
      <CameraRig power={power} explode={explode} focusT={focusT} focusedPart={focusedPart} orbitEnabled={interactive} />
      <Lighting keyIntensity={keyIntensity} rimIntensity={rimIntensity} />
      <group ref={pcGroupRef}>
        <PC power={power} explode={explode} interactive={interactive} />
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
        gl={{ antialias: true, toneMapping: AgXToneMapping, toneMappingExposure: 1.15 }}
      >
        {/* Pure black cinematic void — CLAUDE.md §3 "The void". No fog, no coloured ambient
            wash: "studio noir" keeps colour to the PC's own emissive details only. */}
        <color attach="background" args={[theme.voidBg]} />
        {/* Dim ambient reflections on plastic/glass. Poly Haven's "Dikhololo Night" HDRI
            (CC0) via drei's "night" preset — see src/data/credits.ts */}
        <Environment preset="night" environmentIntensity={0.1} />
        <VoidStage />
        {debug && (
          <Suspense fallback={null}>
            <Perf position="top-left" />
          </Suspense>
        )}
        <EffectComposer>
          <Bloom intensity={0.3} luminanceThreshold={0.72} luminanceSmoothing={0.25} />
          <Vignette eskil={false} offset={0.3} darkness={0.8} />
          <Noise opacity={0.018} />
        </EffectComposer>
      </Canvas>
      <BiosOverlay />
    </div>
  );
}
