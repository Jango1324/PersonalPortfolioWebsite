/**
 * 3/4 hero framing — CLAUDE.md §3 "floating hero in a void": elevated ~20°
 * above the PC's own rest height, rotated ~30° off its straight-on front.
 * Distance is tuned so the tower + CRT read at roughly 40% of the viewport
 * width on desktop. Unlike the camera, the PC itself does all the moving in
 * this composition (the entrance descent, the idle bob/sway/cursor-tilt, the
 * "Open it up" rotation) — the camera stays fixed at this position/target
 * throughout, so these numbers are the one source of truth for framing.
 * Scene is built at 1 unit = 1 real metre, so these are literal metres from
 * the PC's rest position (see `PC_REST_POSITION` below).
 *
 * Tune these by hand: append `?debug` to the URL to get free OrbitControls
 * in place of the fixed rig — drag until it looks right, then read the
 * logged position/target out of the console and paste the values back here.
 */
export const CAMERA_BASE_POSITION: [number, number, number] = [0.65, 0.9, 1.35];
export const CAMERA_LOOK_TARGET: [number, number, number] = [-0.1, 0.35, 0.05];

/**
 * The floating PC's rest pose once settled — unchanged from the desk-era
 * origin so the camera framing above didn't need re-deriving when the desk
 * was removed. "Floating" reads entirely from what's missing underneath it
 * (the void + the glossy floor far below) and from the idle hover/sway, not
 * from the PC itself sitting at some unusual height.
 */
export const PC_REST_POSITION: [number, number, number] = [0, 0, 0];
/** Quarter-turn the PC un-rotates out of during the entrance descent (CLAUDE.md §3 "Entrance"). */
export const PC_ENTRANCE_START_ROTATION_Y = Math.PI / 2;
/** How far above its rest height the PC starts, before descending into frame. */
export const PC_ENTRANCE_START_Y_OFFSET = 1.3;

/** The glossy reflective floor sits below the PC's feet — CLAUDE.md §3 "The void". */
export const VOID_FLOOR_Y = -0.17;
