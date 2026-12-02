import { MathUtils } from 'three';

/**
 * Centred hero framing — CLAUDE.md §3 "floating hero in a void" (Phase 2d
 * centred/noir revision): the PC sits on-axis with the camera, small/medium
 * (~30–35% of viewport height), elevated slightly above. Its own idle yaw
 * (`PC_IDLE_YAW` below) supplies the ¾ read, so the camera itself stays
 * close to on-axis rather than needing a big lateral offset. The camera
 * only ever changes position for the mode-driven dolly/zoom moves (CRT
 * push-in, exploded-view zoom) — see `useModeTransforms` — never for the
 * idle/entrance/facing beats, where the PC does all the moving.
 *
 * Tune these by hand: append `?debug` to the URL to get free OrbitControls
 * in place of the fixed rig — drag until it looks right, then read the
 * logged position/target out of the console and paste the values back here.
 */
export const CAMERA_BASE_POSITION: [number, number, number] = [0, 0.55, 2.15];
export const CAMERA_LOOK_TARGET: [number, number, number] = [0, 0.22, 0];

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

/** The glossy reflective floor sits below the PC's feet — CLAUDE.md §3 "The void". */
export const VOID_FLOOR_Y = -0.17;

/** Duration (s) of the shared "facing" rotation — CLAUDE.md §3/§4. */
export const FACING_DURATION = 1.2;
/** Duration (s) of the power-on LED/CRT-warm + camera dolly beat. */
export const POWER_DURATION = 1.8;
/** Duration (s) of the "Open it up" explode/reassemble beat. */
export const EXPLODE_DURATION = 1.6;
/** Duration (s) of the camera fly-to when focusing a single part. */
export const FOCUS_DURATION = 0.9;

/** Camera pose once dollied fully into the CRT screen — CLAUDE.md §3 "Power on path". */
export const CRT_ZOOM_CAMERA_POSITION: [number, number, number] = [0, 0.3, 0.42];
export const CRT_ZOOM_CAMERA_TARGET: [number, number, number] = [0, 0.3, 0];

/** Camera pose for the fully exploded teardown view — CLAUDE.md §3 "Open it up path". */
export const EXPLODE_CAMERA_POSITION: [number, number, number] = [-0.1, 0.45, 1.25];
export const EXPLODE_CAMERA_TARGET: [number, number, number] = [-0.25, 0.25, 0];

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
  motherboard: { position: [-0.35, 0.1, 0.35], target: [-0.3, 0, -0.1] },
  ram: { position: [-0.45, 0.2, 0.3], target: [-0.45, 0.15, -0.2] },
  heatsinkFan: { position: [-0.25, 0.15, 0.55], target: [-0.3, 0.05, 0.15] },
  soundCard: { position: [-0.35, -0.05, 0.15], target: [-0.35, -0.1, -0.45] },
  psu: { position: [-0.1, 0.45, 0.35], target: [-0.1, 0.5, -0.05] },
  webcam: { position: [-0.1, 0.65, 0.4], target: [-0.1, 0.65, 0] },
};
