/**
 * 3/4 hero framing — CLAUDE.md §3 revision: elevated ~27° above desk level,
 * rotated ~30° off the laptop's straight-on front so the front edge, left
 * side, hinge barrel and lid top are all visible at once. Distance is tuned
 * so the laptop reads at roughly 35-40% of the viewport width on desktop,
 * leaving room for the workbench props arranged around it. Scene is built
 * at 1 unit = 1 real metre, so these are literal metres from the laptop.
 *
 * Tune these by hand: append `?debug` to the URL to get free OrbitControls
 * in place of the fixed rig — drag until it looks right, then read the
 * logged position/target out of the console and paste the values back here.
 */
export const CAMERA_BASE_POSITION: [number, number, number] = [0.41, 0.46, 0.73];
export const CAMERA_LOOK_TARGET: [number, number, number] = [0, 0.04, 0.02];
