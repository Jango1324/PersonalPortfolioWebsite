import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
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
import {
  playCrtThunk,
  playCrtWhine,
  playScrewPing,
  playPanelCreak,
  startFanWhirr,
  stopFanWhirr,
} from '../audio/sfx';

// Debug-only perf HUD (draw calls / triangles) — never touches the main bundle.
const Perf = lazy(() => import('r3f-perf').then((m) => ({ default: m.Perf })));

/** True once the tab is backgrounded — Phase 7 perf: stop rendering entirely while hidden. */
function useTabHidden() {
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.hidden);
  useEffect(() => {
    const onChange = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);
  return hidden;
}

/**
 * Keeps `frameloop="demand"` frames coming at a modest rate while the PC sits quietly behind the
 * terminal/desktop DOM overlay — the blinking cursor, CRT roll/flicker, and idle LED pulse all
 * still animate via existing `useFrame` hooks, which only fire on frames demand mode actually
 * renders. Matches the terminal canvas texture's own redraw rate (`useCrtTerminalTexture.ts`).
 */
function DemandTicker({ fps }: { fps: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const id = setInterval(invalidate, 1000 / fps);
    return () => clearInterval(id);
  }, [invalidate, fps]);
  return null;
}

/** Fires `onCross` once each time `value` crosses `threshold`, in either direction — lets a
 * sound be tied to roughly where an animation phase starts/ends without the tween architecture
 * (a single continuous 0..1 value per `modeTransforms.ts`) needing named keyframe callbacks. */
function useThresholdSfx(value: number, threshold: number, onCross: () => void) {
  const aboveRef = useRef(value >= threshold);
  useEffect(() => {
    const above = value >= threshold;
    if (above !== aboveRef.current) {
      aboveRef.current = above;
      onCross();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onCross is a fresh closure per render by design; only `value` should retrigger this
  }, [value, threshold]);
}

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

  // Sound — CLAUDE.md §3.5/Phase 7: CRT degauss thunk + whine as `power` first ticks up, screw
  // pings and the panel creak as `caseOpen` crosses roughly where the screws finish and the door
  // starts swinging (both directions — see `useThresholdSfx`'s own comment).
  useThresholdSfx(power, 0.06, () => {
    playCrtThunk();
    setTimeout(playCrtWhine, 80);
  });
  useThresholdSfx(caseOpen, 0.08, playScrewPing);
  useThresholdSfx(caseOpen, 0.15, playPanelCreak);

  const caseOpenActive = mode === 'open' || mode === 'focus';
  useEffect(() => {
    if (!caseOpenActive) return undefined;
    startFanWhirr();
    return () => stopFanWhirr();
  }, [caseOpenActive]);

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
/** Matches `useCrtTerminalTexture.ts`'s own canvas redraw rate — no point ticking faster than the
 * content it's redrawing for. */
const DEMAND_TICK_FPS = 12;

export default function Scene() {
  const debug = isDebugMode();
  const mode = useAppStore((s) => s.mode);
  const hidden = useTabHidden();
  // Phase 7 perf: once settled behind the terminal/desktop DOM overlay, nothing on the PC itself
  // needs a full 60fps loop — `demand` plus a throttled ticker (below) keeps the blinking cursor
  // and CRT shader animating at their own pace instead of every browser frame. Every other mode
  // (idle bob/sway, the facing/power/open-case tweens, the interior hover/orbit) keeps `always`.
  const quiet = mode === 'terminal' || mode === 'desktop';
  const frameloop = hidden ? 'never' : quiet ? 'demand' : 'always';

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        frameloop={frameloop}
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
        {quiet && !hidden && <DemandTicker fps={DEMAND_TICK_FPS} />}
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
