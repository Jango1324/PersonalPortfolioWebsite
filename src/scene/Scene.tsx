import { Suspense, lazy } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { theme } from '../app/theme';
import CameraRig from './CameraRig';
import { CAMERA_BASE_POSITION } from './sceneConstants';
import Lighting from './Lighting';
import Desk from './Desk';
import DeskLamp from './DeskLamp';
import Backdrop from './Backdrop';
import PC from './pc/PC';
import BiosOverlay from './BiosOverlay';
import { isDebugMode } from './debugFlag';

// Debug-only perf HUD (draw calls / triangles) — never touches the main bundle.
const Perf = lazy(() => import('r3f-perf').then((m) => ({ default: m.Perf })));
// The dorm room loads as its own chunk after the hero desk/PC — CLAUDE.md §3/§8 progressive loading.
const Room = lazy(() => import('./room/Room'));

/**
 * The 3D workbench scene — lazy-loaded from Landing via React.lazy so
 * three/@react-three/fiber/drei stay out of the main bundle. Scale is
 * 1 unit = 1 real metre (CLAUDE.md §3), so the PC and dense workbench
 * props below are all built at true size.
 */
export default function Scene() {
  const debug = isDebugMode();

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        shadows="variance"
        dpr={[1, 1.75]}
        camera={{ position: CAMERA_BASE_POSITION, fov: 38, near: 0.02, far: 10 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={[theme.bg]} />
        {/* Starts just past the PC/instruments so only the back wall and far
            desk edges fade — CLAUDE.md §3 revision (true-metre scale). */}
        <fog attach="fog" args={[theme.bg, 2.2, 3.6]} />
        {/* Dim ambient reflections on plastic/glass — CLAUDE.md §3 ("kill the white clay look"). */}
        {/* Poly Haven's "Dikhololo Night" HDRI (CC0) via drei's "night" preset — see src/data/credits.ts */}
        <Environment preset="night" environmentIntensity={0.2} />
        <CameraRig />
        <Lighting />
        <Desk />
        <DeskLamp />
        <Backdrop />
        <PC />
        <Suspense fallback={null}>
          <Room />
        </Suspense>
        {debug && (
          <Suspense fallback={null}>
            <Perf position="top-left" />
          </Suspense>
        )}
      </Canvas>
      <BiosOverlay />
    </div>
  );
}
