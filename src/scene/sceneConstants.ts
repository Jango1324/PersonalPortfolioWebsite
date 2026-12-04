import { MathUtils } from 'three';
import { PC_BOUNDS } from './pc/pcBounds';
import {
  CRT_SCREEN_WIDTH as PC_CRT_SCREEN_WIDTH,
  CRT_SCREEN_HEIGHT as PC_CRT_SCREEN_HEIGHT,
} from './pc/constants';

/** Vertical field of view of the main `Canvas` camera — kept here so the framing maths below can reference it. */
export const CAMERA_FOV_DEG = 38;
/** Elevation above the PC's own centre for a product-shot angle, without ever un-centring it (CLAUDE.md §3 "Framing"). */
const CAMERA_ELEVATION_DEG = 10;
/** Vertical framing target — CLAUDE.md §3 "Framing": "~22-25% of viewport height". Three.js's `fov` is vertical, so this
 * one number also governs the mobile portrait case (~70% of viewport width) for free: see the comment below. */
const TARGET_HEIGHT_FRACTION = 0.235;

/**
 * Centred hero framing — CLAUDE.md §3 "Framing" (Phase 2e-A full-void
 * revision): the camera looks exactly at `PC_BOUNDS.center` (computed in
 * `pc/pcBounds.ts` from the PC's own geometry, not eyeballed), so the PC's
 * bounding box sits dead centre in the viewport both horizontally and
 * vertically — the camera carries no artistic lateral offset. Distance is
 * derived from `PC_BOUNDS.size` so the PC reads at ~22-25% of viewport
 * height. Three.js's `fov` is the *vertical* field of view regardless of
 * aspect ratio, so this single distance/target pair produces the same
 * height fraction on every breakpoint automatically — it also happens to
 * put this PC's particular width/height ratio at ~70% of viewport width on
 * a 390×844 portrait screen (see CLAUDE.md §3's mobile framing note), so no
 * separate responsive logic is needed.
 *
 * The camera only ever changes position for the mode-driven dolly/zoom
 * moves (CRT push-in, exploded-view zoom) — see `useModeTransforms` — never
 * for the idle/entrance/facing beats, where the PC does all the moving.
 *
 * Tune `TARGET_HEIGHT_FRACTION`/`CAMERA_ELEVATION_DEG` above by hand if the
 * framing ever needs adjusting; append `?debug` to the URL for free
 * OrbitControls to check how it reads interactively.
 */
const cameraDistance =
  PC_BOUNDS.size[1] /
  (TARGET_HEIGHT_FRACTION * 2 * Math.tan(MathUtils.degToRad(CAMERA_FOV_DEG) / 2));
const elevationRad = MathUtils.degToRad(CAMERA_ELEVATION_DEG);

/**
 * Vertical re-aim for the editorial poster layout's middle band — CLAUDE.md §3 "Layout" (Phase
 * 2g): "re-frame the camera so the PC is centred in the middle band", which now sits between the
 * top chrome (rule + giant wordmark + rule + info row) and the bottom chrome (action row + rule
 * + giant wordmark + rule) rather than spanning the full viewport. A positive fraction re-aims
 * the camera to push the PC *down* on screen (the look-target rises relative to the PC, so the
 * PC falls below it), for when the bottom chrome block is taller than the top one.
 *
 * Deliberately a pure re-aim (`CAMERA_LOOK_TARGET`'s Y shifts; `CAMERA_BASE_POSITION` stays
 * exactly as before, still measured from the PC's own true centre) rather than translating the
 * whole camera rig — a camera pitch change pans the projected image without touching the PC's
 * apparent size, which a combined position+target translation would very slightly do too.
 *
 * Tuned empirically against a screenshot (same workflow as every other camera constant in this
 * file), not derived purely from the CSS rem values in `Landing.module.css`, since line-height
 * and font-metric rounding shift real rendered block heights slightly from any closed-form
 * estimate.
 */
const MIDDLE_BAND_VERTICAL_OFFSET_FRACTION = 0;
const viewportHeightWorldUnitsAtTarget =
  2 * cameraDistance * Math.tan(MathUtils.degToRad(CAMERA_FOV_DEG) / 2);
const verticalRetargetY = MIDDLE_BAND_VERTICAL_OFFSET_FRACTION * viewportHeightWorldUnitsAtTarget;

export const CAMERA_LOOK_TARGET: [number, number, number] = [
  PC_BOUNDS.center[0],
  PC_BOUNDS.center[1] + verticalRetargetY,
  PC_BOUNDS.center[2],
];
export const CAMERA_BASE_POSITION: [number, number, number] = [
  PC_BOUNDS.center[0],
  PC_BOUNDS.center[1] + cameraDistance * Math.sin(elevationRad),
  PC_BOUNDS.center[2] + cameraDistance * Math.cos(elevationRad),
];

/**
 * The floating PC's rest pose once settled. Unlike Phase 2c, the PC itself
 * now carries a real idle yaw (rather than relying purely on camera
 * placement for the ¾ read), since the "facing" beat needs a non-zero
 * starting angle to rotate out of.
 */
export const PC_REST_POSITION: [number, number, number] = [0, 0, 0];
/** The PC's resting ¾ yaw — CLAUDE.md §1/§3 "slight ¾ yaw (~20°)". */
export const PC_IDLE_YAW = MathUtils.degToRad(20);
/** Quarter-turn the PC un-rotates out of during the entrance descent, landing at `PC_IDLE_YAW`. */
export const PC_ENTRANCE_START_ROTATION_Y = Math.PI / 2;
/** How far above its rest height the PC starts, before descending into frame. */
export const PC_ENTRANCE_START_Y_OFFSET = 1.3;

/** Duration (s) of the shared "facing" rotation — CLAUDE.md §3/§4. */
export const FACING_DURATION = 1.2;
/** Duration (s) of the combined power-on LED/CRT-warm + continuous camera dolly beat. */
export const POWER_DURATION = 3.0;
/** Where the LED/CRT warm-up (degauss, dot -> line -> raster) ends and the continuous camera dolly begins, within the shared 0..1 `power` progress. */
export const POWER_WARMUP_END = 0.3;
/** Duration (s) of the "Open it up" door-open/close beat (camera-to-side, screws, door swing, push-in — all staggered within this one window). */
export const CASE_OPEN_DURATION = 1.8;
/** Duration (s) of the camera fly-to when focusing a single part. */
export const FOCUS_DURATION = 0.9;

/**
 * Camera pose once the continuous power-on dolly finishes — CLAUDE.md §3
 * "Power-on framing" (Phase 2f): the 4:3 rounded-corner screen opening sits
 * centred exactly in the viewport with an even bezel margin, filling
 * ~85% of the viewport height. The screen's own size comes from
 * `pc/constants.ts` (the single source for the 4:3 fit, shared with the CRT
 * shader's rounded-rect mask) rather than being re-derived here; its
 * position is computed from the same body/bezel layout CRT.tsx uses, not
 * eyeballed, same reasoning as `pcBounds.ts`'s idle framing.
 */
const CRT_SCREEN_CENTER: [number, number, number] = [
  0,
  0.03 + (0.36 + 0.015) / 2,
  0.4 * 0.5 + 0.001,
];
const TARGET_CRT_FILL_FRACTION = 0.85;
const crtZoomDistance =
  PC_CRT_SCREEN_HEIGHT /
  (TARGET_CRT_FILL_FRACTION * 2 * Math.tan(MathUtils.degToRad(CAMERA_FOV_DEG) / 2));

export const CRT_ZOOM_CAMERA_TARGET: [number, number, number] = CRT_SCREEN_CENTER;
export const CRT_ZOOM_CAMERA_POSITION: [number, number, number] = [
  CRT_SCREEN_CENTER[0],
  CRT_SCREEN_CENTER[1],
  CRT_SCREEN_CENTER[2] + crtZoomDistance,
];
/** Unused directly but documents the screen's own size for anything else that needs it. */
export const CRT_SCREEN_SIZE: [number, number] = [PC_CRT_SCREEN_WIDTH, PC_CRT_SCREEN_HEIGHT];

/**
 * Camera poses for the "Open it up" path — CLAUDE.md §3 (Phase 6, replacing
 * the earlier radial-explode framing entirely). Two stages, both driven by
 * the shared `caseOpen` progress via their own window (see `CameraRig.tsx`):
 *
 * 1. `TOWER_SIDE_CAMERA_*` — a ¾ survey pose on the tower itself (not the
 *    whole former "assembly" — the CRT/keyboard/mouse only slide slightly
 *    aside now, they're not part of this framing) while the thumbscrews pop
 *    and the door swings open.
 * 2. `INTERIOR_CAMERA_*` — pushed in along the same viewing direction once
 *    the door is open, so the cavity fills ~80% of the viewport.
 *
 * Both re-centre on the tower/cavity rather than the old "whole exploded
 * assembly" centre, and keep roughly the same viewing *direction* the old
 * `EXPLODE_CAMERA_POSITION`/`_TARGET` pair used (already verified by
 * screenshot to read well against `TOWER_SIDE_YAW`'s rotation below) —
 * only the distance and re-centring changed. Starting values; verify/tune
 * against a screenshot same as every other camera constant in this file.
 */
export const TOWER_SIDE_CAMERA_POSITION: [number, number, number] = [-0.288, 0.383, 1.162];
export const TOWER_SIDE_CAMERA_TARGET: [number, number, number] = [-0.32, 0.23, -0.02];

export const INTERIOR_CAMERA_POSITION: [number, number, number] = [-0.245, 0.335, 0.876];
export const INTERIOR_CAMERA_TARGET: [number, number, number] = [-0.267, 0.23, 0.065];

/** Within the shared 0..1 `caseOpen` progress: camera eases to the ¾ survey pose over this
 * slice, then (after the door has swung open) pushes in to the interior pose over the second. */
export const TOWER_SIDE_CAMERA_WINDOW: [number, number] = [0, 0.4];
export const INTERIOR_PUSH_IN_WINDOW: [number, number] = [0.6, 1];

/** Limited drag-orbit once settled inside the case — CLAUDE.md §3 "Open it up path" (Phase 6,
 * tighter than the old exploded-view's ±35°/±15° since the camera is now close inside a cavity). */
export const INTERIOR_ORBIT_MAX_YAW = MathUtils.degToRad(25);
export const INTERIOR_ORBIT_MAX_PITCH = MathUtils.degToRad(10);

/**
 * Extra yaw applied to the tower's own group (on top of the PC group's
 * 0° "facing" rotation) so its side-panel/door face turns toward the camera
 * for the ¾ view — CLAUDE.md §3 "the camera moves to the tower's own ¾-left
 * angle". Same rotation the old `TOWER_EXPLODE_YAW` used, renamed.
 */
export const TOWER_SIDE_YAW = MathUtils.degToRad(-58);

/** How far the CRT/keyboard/mouse slide aside (their own local axes) during "Open it up" — Phase
 * 6 shrank these from the old explode's "fly off into the dark" distances: the new copy is
 * "dim and slide slightly aside", not off-screen. */
export const CRT_SLIDE_OFFSET: [number, number, number] = [0.18, 0.02, -0.08];
export const KEYBOARD_SLIDE_OFFSET: [number, number, number] = [-0.13, -0.02, 0.12];
export const MOUSE_SLIDE_OFFSET: [number, number, number] = [0.08, -0.02, 0.13];

/**
 * Per-part camera nudge away from `INTERIOR_CAMERA_POSITION`/`_TARGET` when
 * easing in to focus a part — CLAUDE.md §3 "click eases the camera closer to
 * the part". Approximate (tuned by eye against each part's known assembled
 * position in `Tower.tsx`) rather than computed live from the 3D scene
 * graph, which would need ref-forwarding every part back up to the camera
 * rig. Only the 6 clickable project parts get an entry — the webcam is no
 * longer focusable (Phase 6: it stays a static CRT accessory).
 *
 * **(Phase 6c)** Recomputed for the new "real ATX layout" positions in
 * `Tower.tsx` (motherboard/GPU/sound card/PSU all moved to genuinely
 * different spots rather than clustering near one small area) by running
 * each part's own tower-local position through the same offset + ¾-yaw
 * rotation `PC.tsx` applies to the whole tower group (`TOWER_X`/`TOWER_SIDE_YAW`
 * at full `caseOpen`), then pulling the camera back along the same general
 * direction the old values used. Like the old values, these are a step
 * removed from exact — re-tune against a screenshot if the framing reads
 * off.
 */
export const FOCUS_CAMERA_OFFSETS: Record<
  string,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  motherboard: { position: [-0.302, 0.2, 0.444], target: [-0.362, 0.2, -0.106] },
  ram: { position: [-0.223, 0.355, 0.4], target: [-0.283, 0.355, -0.15] },
  heatsinkFan: { position: [-0.275, 0.27, 0.449], target: [-0.335, 0.27, -0.101] },
  soundCard: { position: [-0.198, 0.15, 0.394], target: [-0.258, 0.15, -0.156] },
  gpu: { position: [-0.212, 0.14, 0.419], target: [-0.272, 0.14, -0.132] },
  psu: { position: [-0.135, 0.399, 0.452], target: [-0.195, 0.399, -0.098] },
};
