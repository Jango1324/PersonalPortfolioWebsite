/**
 * 3/4 hero framing — CLAUDE.md §3 revision: elevated ~20° above desk level,
 * rotated ~30° off the PC's straight-on front. Distance is tuned so the
 * tower + CRT read at roughly 40% of the viewport width on desktop, leaving
 * room for the workbench props arranged around them. The target sits at
 * mid-case height (not desk height) so the back wall's pegboard stays in
 * frame instead of being cropped off the top — a lower target pushes the
 * whole wall below the visible window. Scene is built at 1 unit = 1 real
 * metre, so these are literal metres from the PC.
 *
 * Tune these by hand: append `?debug` to the URL to get free OrbitControls
 * in place of the fixed rig — drag until it looks right, then read the
 * logged position/target out of the console and paste the values back here.
 */
export const CAMERA_BASE_POSITION: [number, number, number] = [0.65, 0.9, 1.35];
export const CAMERA_LOOK_TARGET: [number, number, number] = [-0.1, 0.35, 0.05];
