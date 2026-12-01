/**
 * Shared dimensions and hinge angles for the procedural laptop. Every part
 * file measures itself off these so the pieces stay aligned, and later
 * phases (GSAP open/flip timelines) animate `rotation.x` between the two
 * hinge angles defined here instead of guessing new numbers.
 *
 * Scene scale: 1 unit = 10 cm. Footprint 30 x 24 cm, ~5 cm thick closed
 * (base 3.2 cm + lid 1.8 cm) — CLAUDE.md §3 revision.
 */

export const BASE_WIDTH = 3.0;
export const BASE_DEPTH = 2.4;
export const BASE_HEIGHT = 0.32;
export const BASE_CORNER_RADIUS = 0.07;

export const KEYBOARD_INSET = 0.26;
export const KEY_SIZE = 0.14;
export const KEY_GAP = 0.03;
export const KEY_HEIGHT = 0.05;
export const KEYBOARD_COLS = 15;
export const KEYBOARD_ROWS = 5;

export const BEZEL_THICKNESS = 0.18;
export const LID_DEPTH = BASE_DEPTH;
export const LID_THICKNESS = 0.18;

/** Small physical clearance between the keyboard deck and the closed lid's underside. */
export const LID_GAP = 0.012;

/**
 * Hinge pivot sits level with the keyboard deck's back edge — the same height
 * as the tallest keycaps' tops plus a tiny clearance — matching where a real
 * hinge barrel joins base and lid. The lid hangs with its *bottom* face at
 * this height (not its top), so closing it can never dip below the keys.
 */
export const KEY_TOP_Y = BASE_HEIGHT + 0.015 + KEY_HEIGHT;
export const HINGE_Y = KEY_TOP_Y + LID_GAP;
export const HINGE_Z = -BASE_DEPTH / 2;
export const HINGE_BARREL_RADIUS = 0.055;
export const HINGE_BARREL_LENGTH = 0.5;

/** rotation.x of the Lid's hinge group. 0 = resting flat/closed on the keyboard. */
export const LID_CLOSED_ROTATION_X = 0;
/** Open angle a future GSAP timeline (Phase 3) will animate toward. */
export const LID_OPEN_ROTATION_X = -1.95; // ~ -112°, past-vertical laptop-screen angle
