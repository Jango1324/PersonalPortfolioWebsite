import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Vector3 } from 'three';
import { CAMERA_BASE_POSITION, CAMERA_LOOK_TARGET } from './sceneConstants';
import { isDebugMode } from './debugFlag';

const LOOK_TARGET = new Vector3(...CAMERA_LOOK_TARGET);
/** How long the camera must sit still after a drag before we log it — debounces OrbitControls' damping tail. */
const LOG_DEBOUNCE_MS = 350;

/**
 * Fixed cinematic rig — CLAUDE.md §3 "the PC is the thing that moves, not
 * the camera": unlike the desk-era rig, the camera itself no longer moves
 * at all (no intro dolly, no mouse parallax) — the PC group carries the
 * entrance descent, the idle bob/sway, and the cursor-tilt (see
 * IntroCamera.ts's `usePcEntrance`/`usePcIdle`). With `?debug` in the URL
 * this swaps to free drei OrbitControls so framing can be hand-tuned; paste
 * the printed position/target back into sceneConstants.ts.
 */
export default function CameraRig() {
  const { camera } = useThree();
  const debug = isDebugMode();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const logTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    camera.position.set(...CAMERA_BASE_POSITION);
    camera.lookAt(LOOK_TARGET);
  }, [camera]);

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
