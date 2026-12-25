import { lazy, Suspense, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

// `?debug`-only free camera. drei's `OrbitControls` statically imports `three-stdlib`'s barrel
// (every loader/modifier/util it ships, including `BufferGeometryUtils` — 923 kB alone), so a
// plain top-level import would ship that whole barrel to every visitor. Importing drei's own
// `index.js` barrel here (even dynamically) re-merges it with the many OTHER static `'@react-
// three/drei'` imports elsewhere in the scene, undoing the split — importing the specific
// submodule file instead keeps this one genuinely isolated, fetched only when `?debug` renders it.
const OrbitControls = lazy(() => import('@react-three/drei/core/OrbitControls.js').then((m) => ({ default: m.OrbitControls })));
import { MathUtils, Vector3 } from 'three';
import type { PartId } from '../data/types';
import {
  CAMERA_BASE_POSITION,
  CAMERA_LOOK_TARGET,
  CRT_ZOOM_CAMERA_POSITION,
  CRT_ZOOM_CAMERA_TARGET,
  TOWER_SIDE_CAMERA_POSITION,
  TOWER_SIDE_CAMERA_TARGET,
  TOWER_SIDE_CAMERA_WINDOW,
  INTERIOR_CAMERA_POSITION,
  INTERIOR_CAMERA_TARGET,
  INTERIOR_PUSH_IN_WINDOW,
  INTERIOR_ORBIT_MAX_YAW,
  INTERIOR_ORBIT_MAX_PITCH,
  FOCUS_CAMERA_OFFSETS,
  POWER_WARMUP_END,
} from './sceneConstants';
import { remap01 } from './pc/caseOpen';
import { NO_KEY_LIGHT_LAYER } from './pc/constants';
import { isDebugMode } from './debugFlag';

/** How long the camera must sit still after a drag before we log it — debounces OrbitControls' damping tail. */
const LOG_DEBOUNCE_MS = 350;
/** Drag-to-radian sensitivity for the interior-view orbit. */
const DRAG_SENSITIVITY = 0.006;
/** How quickly the orbit offset springs back to centre once released. */
const SPRING_EASE = 0.08;

const IDLE_POS = new Vector3(...CAMERA_BASE_POSITION);
const IDLE_TARGET = new Vector3(...CAMERA_LOOK_TARGET);
const CRT_POS = new Vector3(...CRT_ZOOM_CAMERA_POSITION);
const CRT_TARGET = new Vector3(...CRT_ZOOM_CAMERA_TARGET);
const TOWER_SIDE_POS = new Vector3(...TOWER_SIDE_CAMERA_POSITION);
const TOWER_SIDE_TARGET_V = new Vector3(...TOWER_SIDE_CAMERA_TARGET);
const INTERIOR_POS = new Vector3(...INTERIOR_CAMERA_POSITION);
const INTERIOR_TARGET = new Vector3(...INTERIOR_CAMERA_TARGET);

/** A point orbited around `center` at the given yaw/pitch offset from its current spherical angle. */
function orbit(basePos: Vector3, center: Vector3, yawOffset: number, pitchOffset: number): Vector3 {
  const offset = basePos.clone().sub(center);
  const radius = offset.length();
  if (radius < 1e-5) return basePos.clone();
  const baseYaw = Math.atan2(offset.x, offset.z);
  const basePitch = Math.asin(MathUtils.clamp(offset.y / radius, -1, 1));
  const yaw = baseYaw + yawOffset;
  const pitch = MathUtils.clamp(basePitch + pitchOffset, -Math.PI / 2 + 0.05, Math.PI / 2 - 0.05);
  const x = radius * Math.cos(pitch) * Math.sin(yaw);
  const y = radius * Math.sin(pitch);
  const z = radius * Math.cos(pitch) * Math.cos(yaw);
  return center.clone().add(new Vector3(x, y, z));
}

interface CameraRigProps {
  power: number;
  caseOpen: number;
  focusT: number;
  focusedPart: PartId | null;
  /** Drag-orbit is only live in the settled `open` view, not mid-transition or while focused. */
  orbitEnabled: boolean;
}

/**
 * Mode-driven camera — CLAUDE.md §3: fixed at the centred idle framing until
 * `power` (CRT dolly-in) or `caseOpen` (¾ survey, then push into the
 * interior) pulls it elsewhere; `focusT` pulls it in further on a specific
 * part. A small drag-orbit (±25°/±10°, springs back) is live only once
 * settled inside the case. With `?debug` in the URL this all steps aside
 * for free drei OrbitControls.
 */
export default function CameraRig({ power, caseOpen, focusT, focusedPart, orbitEnabled }: CameraRigProps) {
  const { camera, gl } = useThree();
  const debug = isDebugMode();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const logTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const orbitRef = useRef({ yaw: 0, pitch: 0 });
  const dragRef = useRef({ active: false, startX: 0, startY: 0, startYaw: 0, startPitch: 0 });

  // The CRT glass lives on `NO_KEY_LIGHT_LAYER` only (CRT.tsx) so the key light never gives it a
  // hot specular glare — CLAUDE.md §3.5 "CRT glass: no hot specular glare" (Phase 2f). The camera
  // must enable that layer too, in addition to the default layer 0, or the glass simply
  // disappears from render entirely.
  useEffect(() => {
    camera.layers.enable(NO_KEY_LIGHT_LAYER);
  }, [camera]);

  useEffect(() => {
    if (debug) return undefined;
    const el = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (!orbitEnabled) return;
      dragRef.current = { active: true, startX: e.clientX, startY: e.clientY, startYaw: orbitRef.current.yaw, startPitch: orbitRef.current.pitch };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      orbitRef.current.yaw = MathUtils.clamp(
        dragRef.current.startYaw + dx * DRAG_SENSITIVITY,
        -INTERIOR_ORBIT_MAX_YAW,
        INTERIOR_ORBIT_MAX_YAW,
      );
      orbitRef.current.pitch = MathUtils.clamp(
        dragRef.current.startPitch - dy * DRAG_SENSITIVITY,
        -INTERIOR_ORBIT_MAX_PITCH,
        INTERIOR_ORBIT_MAX_PITCH,
      );
    };
    const onPointerUp = () => {
      dragRef.current.active = false;
    };

    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [debug, gl, orbitEnabled]);

  useFrame(() => {
    if (debug) return;

    if (!dragRef.current.active && (orbitRef.current.yaw !== 0 || orbitRef.current.pitch !== 0)) {
      orbitRef.current.yaw += (0 - orbitRef.current.yaw) * SPRING_EASE;
      orbitRef.current.pitch += (0 - orbitRef.current.pitch) * SPRING_EASE;
    }
    if (!orbitEnabled && !dragRef.current.active) {
      orbitRef.current.yaw = 0;
      orbitRef.current.pitch = 0;
    }

    let pos = IDLE_POS.clone();
    let target = IDLE_TARGET.clone();

    if (power > 0) {
      // The LED/CRT warm-up plays first (power 0 -> POWER_WARMUP_END) with the camera still at
      // idle; only once that's done does the continuous dolly into the screen begin — CLAUDE.md
      // §3 "Power on path".
      const dollyT = remap01(power, POWER_WARMUP_END, 1);
      pos = IDLE_POS.clone().lerp(CRT_POS, dollyT);
      target = IDLE_TARGET.clone().lerp(CRT_TARGET, dollyT);
    } else if (caseOpen > 0) {
      // Two windows within the same shared `caseOpen` progress (CLAUDE.md §3 "Open it up path",
      // Phase 6): `sideT` eases from idle to the ¾ survey pose over the first window and reaches
      // 1 before the second window starts, so it doubles as the overall "how far from idle"
      // blend; `pushT` then carries the survey pose on to the pushed-in interior pose once the
      // door has swung open.
      const sideT = remap01(caseOpen, TOWER_SIDE_CAMERA_WINDOW[0], TOWER_SIDE_CAMERA_WINDOW[1]);
      const pushT = remap01(caseOpen, INTERIOR_PUSH_IN_WINDOW[0], INTERIOR_PUSH_IN_WINDOW[1]);
      const basePos = TOWER_SIDE_POS.clone().lerp(INTERIOR_POS, pushT);
      const baseTarget = TOWER_SIDE_TARGET_V.clone().lerp(INTERIOR_TARGET, pushT);
      const orbitedPos = orbit(basePos, baseTarget, orbitRef.current.yaw, orbitRef.current.pitch);

      pos = IDLE_POS.clone().lerp(orbitedPos, sideT);
      target = IDLE_TARGET.clone().lerp(baseTarget, sideT);

      if (focusT > 0 && focusedPart) {
        const focusPose = FOCUS_CAMERA_OFFSETS[focusedPart];
        if (focusPose) {
          pos = pos.clone().lerp(new Vector3(...focusPose.position), focusT);
          target = target.clone().lerp(new Vector3(...focusPose.target), focusT);
        }
      }
    }

    camera.position.copy(pos);
    camera.lookAt(target);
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
    <Suspense fallback={null}>
      <OrbitControls
        ref={controlsRef}
        target={CAMERA_LOOK_TARGET}
        minDistance={0.15}
        maxDistance={4}
        maxPolarAngle={Math.PI / 2 - 0.02}
        onChange={scheduleLog}
      />
    </Suspense>
  );
}
