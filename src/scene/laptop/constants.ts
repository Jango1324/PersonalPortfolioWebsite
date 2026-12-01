/**
 * Shared dimensions and hinge angles for the procedural laptop. Every part
 * file measures itself off these so the pieces stay aligned, and later
 * phases (GSAP open/flip timelines) animate `rotation.x` between the two
 * hinge angles defined here instead of guessing new numbers.
 */

export const BASE_WIDTH = 2.6;
export const BASE_DEPTH = 1.9;
export const BASE_HEIGHT = 0.22;
export const BASE_CORNER_RADIUS = 0.06;

export const KEYBOARD_INSET = 0.22;
export const KEY_SIZE = 0.13;
export const KEY_GAP = 0.025;
export const KEY_HEIGHT = 0.045;
export const KEYBOARD_COLS = 15;
export const KEYBOARD_ROWS = 5;

export const BEZEL_THICKNESS = 0.16;
export const LID_DEPTH = BASE_DEPTH;
export const LID_THICKNESS = 0.14;

/** Hinge pivot sits at the back-top edge of the base, clearing the tallest keycaps. */
export const HINGE_Y = BASE_HEIGHT + KEY_HEIGHT + 0.015;
export const HINGE_Z = -BASE_DEPTH / 2;

/** rotation.x of the Lid's hinge group. 0 = resting flat/closed on the keyboard. */
export const LID_CLOSED_ROTATION_X = 0;
/** Open angle a future GSAP timeline (Phase 3) will animate toward. */
export const LID_OPEN_ROTATION_X = -1.95; // ~ -112°, past-vertical laptop-screen angle
