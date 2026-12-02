import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Vector3 } from 'three';
import { CAMERA_BASE_POSITION, CAMERA_LOOK_TARGET } from './sceneConstants';
import { isDebugMode } from './debugFlag';
import { useIntroCamera } from './IntroCamera';

const LOOK_TARGET = new Vector3(...CAMERA_LOOK_TARGET);
const PARALLAX_X = 0.047;
const PARALLAX_Y = 0.025;
const EASE = 0.06;
/** How long the camera must sit still after a drag before we log it — debounces OrbitControls' damping tail. */
const LOG_DEBOUNCE_MS = 350;

/**
 * Fixed cinematic rig with gentle mouse parallax (±~2° max) — CLAUDE.md §3.
 * With `?debug` in the URL this swaps to free drei OrbitControls. Dragging
 * fires `onChange` continuously (including through OrbitControls' damping
 * inertia), so logging is debounced from there rather than hung off `onEnd`
 * — paste the printed position/target back into sceneConstants.ts.
 */
export default function CameraRig() {
  const { camera } = useThree();
  const debug = isDebugMode();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const logTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const introPlayingRef = useIntroCamera();

  useFrame(({ pointer }) => {
    if (debug || introPlayingRef.current) return;
    const targetX = CAMERA_BASE_POSITION[0] + pointer.x * PARALLAX_X;
    const targetY = CAMERA_BASE_POSITION[1] + pointer.y * PARALLAX_Y;
    camera.position.x += (targetX - camera.position.x) * EASE;
    camera.position.y += (targetY - camera.position.y) * EASE;
    camera.position.z = CAMERA_BASE_POSITION[2];
    camera.lookAt(LOOK_TARGET);
  });

  if (!debug) return null;

  const scheduleLog = () => {
    clearTimeout(logTimer.current);
    logTimer.current = setTimeout(() => {
      const controls = controlsRef.current;
      if (!controls) return;
      const pos = camera.position.toArray().map((n) => Number(n.toFixed(3)));
      const target = controls.target.toArray().map((n) => Number(n.toFixed(3)));
      console.log('[camera debug] position:', pos, 'target:', target);
    }, LOG_DEBOUNCE_MS);
  };

  return (
    <OrbitControls
      ref={controlsRef}
      target={CAMERA_LOOK_TARGET}
      minDistance={0.15}
      maxDistance={3}
      maxPolarAngle={Math.PI / 2 - 0.02}
      onChange={scheduleLog}
    />
  );
}
