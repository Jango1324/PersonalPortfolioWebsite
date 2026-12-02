import { MathUtils } from 'three';
import { PC_BOUNDS } from './pc/pcBounds';
import { CRT_SCREEN_WIDTH as PC_CRT_SCREEN_WIDTH, CRT_SCREEN_HEIGHT as PC_CRT_SCREEN_HEIGHT } from './pc/constants';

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
  PC_BOUNDS.size[1] / (TARGET_HEIGHT_FRACTION * 2 * Math.tan(MathUtils.degToRad(CAMERA_FOV_DEG) / 2));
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
const viewportHeightWorldUnitsAtTarget = 2 * cameraDistance * Math.tan(MathUtils.degToRad(CAMERA_FOV_DEG) / 2);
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
/** Duration (s) of the "Open it up" explode/reassemble beat. */
export const EXPLODE_DURATION = 1.6;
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
const CRT_SCREEN_CENTER: [number, number, number] = [0, 0.03 + (0.36 + 0.015) / 2, 0.4 * 0.5 + 0.001];
const TARGET_CRT_FILL_FRACTION = 0.85;
const crtZoomDistance =
  PC_CRT_SCREEN_HEIGHT / (TARGET_CRT_FILL_FRACTION * 2 * Math.tan(MathUtils.degToRad(CAMERA_FOV_DEG) / 2));

export const CRT_ZOOM_CAMERA_TARGET: [number, number, number] = CRT_SCREEN_CENTER;
export const CRT_ZOOM_CAMERA_POSITION: [number, number, number] = [
  CRT_SCREEN_CENTER[0],
  CRT_SCREEN_CENTER[1],
  CRT_SCREEN_CENTER[2] + crtZoomDistance,
];
/** Unused directly but documents the screen's own size for anything else that needs it. */
export const CRT_SCREEN_SIZE: [number, number] = [PC_CRT_SCREEN_WIDTH, PC_CRT_SCREEN_HEIGHT];

/**
 * Camera pose for the fully exploded teardown view — CLAUDE.md §3 "Open it
 * up path" (Phase 2f's compact explode): "the assembly stays one readable
 * PC shape, centred, filling ~70% of the viewport" with "~10% margin".
 *
 * Only mildly closer than Phase 2d/2e-A's original framing, **not** scaled
 * down in proportion to `explodeConstants.ts`'s tightened internal offsets
 * — an earlier pass here did exactly that and badly over-corrected: the
 * side panel is a flat ~0.42×0.42m `RoundedBox` (`SidePanel.tsx`, matching
 * the tower's own face), so its *physical size*, not how far it travels,
 * is what has to fit the frame without "a huge slab across the screen"
 * (CLAUDE.md §3 "Open it up path"). Shrinking the internals' offsets
 * doesn't shrink the panel, so the camera can't pull in nearly as far as
 * the internals alone would suggest — verified by screenshot after the
 * over-correction made the panel fill most of the viewport.
 */
export const EXPLODE_CAMERA_POSITION: [number, number, number] = [-0.26, 0.39, 1.41];
export const EXPLODE_CAMERA_TARGET: [number, number, number] = [-0.3, 0.2, -0.05];

/** Limited drag-orbit around the exploded-view camera target — CLAUDE.md §3 "Open it up path". */
export const EXPLODE_ORBIT_MAX_YAW = MathUtils.degToRad(35);
export const EXPLODE_ORBIT_MAX_PITCH = MathUtils.degToRad(15);

/**
 * Extra yaw applied to the tower's own group (on top of the PC group's
 * 0° "facing" rotation) so its side-panel face turns toward the camera for
 * the exploded ¾ view — CLAUDE.md §3 "the tower turns to a ¾ view of its
 * left side".
 */
export const TOWER_EXPLODE_YAW = MathUtils.degToRad(-58);

/** How far the CRT/keyboard/mouse slide away (their own local axes) during "Open it up". */
export const CRT_SLIDE_OFFSET: [number, number, number] = [0.55, 0.05, -0.25];
export const KEYBOARD_SLIDE_OFFSET: [number, number, number] = [-0.4, -0.05, 0.35];
export const MOUSE_SLIDE_OFFSET: [number, number, number] = [0.25, -0.05, 0.4];

/** Where the webcam ends up once it detaches from the CRT and joins the tower assembly. */
export const WEBCAM_TOWER_JOIN_OFFSET: [number, number, number] = [0.02, 0.62, 0.1];

/**
 * Per-part camera nudge away from `EXPLODE_CAMERA_POSITION`/`_TARGET` when
 * flying in to focus a part — CLAUDE.md §3 "click flies the camera to frame
 * it". Approximate (tuned by eye against each part's known exploded
 * position) rather than computed live from the 3D scene graph, which would
 * need ref-forwarding every exploded part back up to the camera rig.
 */
export const FOCUS_CAMERA_OFFSETS: Record<string, { position: [number, number, number]; target: [number, number, number] }> = {
  motherboard: { position: [-0.175, 0.05, 0.175], target: [-0.15, 0, -0.05] },
  ram: { position: [-0.225, 0.1, 0.15], target: [-0.225, 0.075, -0.1] },
  heatsinkFan: { position: [-0.125, 0.075, 0.275], target: [-0.15, 0.025, 0.075] },
  soundCard: { position: [-0.175, -0.025, 0.075], target: [-0.175, -0.05, -0.225] },
  psu: { position: [-0.05, 0.225, 0.175], target: [-0.05, 0.25, -0.025] },
  webcam: { position: [-0.05, 0.325, 0.2], target: [-0.05, 0.325, 0] },
};
