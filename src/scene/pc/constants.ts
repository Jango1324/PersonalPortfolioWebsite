/**
 * Shared dimensions for the procedural retro PC — CLAUDE.md §3 revision
 * (laptop → beige mid-tower + 15" CRT + keyboard + mouse). 1 unit = 1 metre,
 * matching the rest of the bench.
 */

// Tower (mid-tower case, sits on the desk to the CRT's left)
export const TOWER_WIDTH = 0.2;
export const TOWER_HEIGHT = 0.45;
export const TOWER_DEPTH = 0.45;
export const TOWER_CORNER_RADIUS = 0.004;

/** Side panel is modelled as its own mesh flush against the tower's +X (right) face. */
export const PANEL_THICKNESS = 0.003;
export const PANEL_INSET = 0.015;

export const THUMBSCREW_RADIUS = 0.006;
export const THUMBSCREW_DEPTH = 0.008;

// CRT monitor (sits to the tower's right, front of the setup)
export const CRT_WIDTH = 0.38;
export const CRT_HEIGHT = 0.36;
export const CRT_DEPTH = 0.4;
export const CRT_BEZEL = 0.05;
export const CRT_SCREEN_CURVE = 0.012;
export const CRT_STAND_HEIGHT = 0.03;

/**
 * The screen opening is 4:3 with rounded corners — CLAUDE.md §3 "Power-on
 * framing" (Phase 2f) — fit within the bezel cutout at a true 4:3 ratio. The
 * cutout (`CRT_WIDTH/HEIGHT` minus `CRT_BEZEL` on each side) is wider than
 * 4:3, so width is the limiting dimension; the leftover sits as extra
 * vertical bezel rather than distorting the ratio.
 */
const BEZEL_CUTOUT_WIDTH = CRT_WIDTH - CRT_BEZEL * 2;
const BEZEL_CUTOUT_HEIGHT = CRT_HEIGHT - CRT_BEZEL * 2;
export const CRT_SCREEN_WIDTH = Math.min(BEZEL_CUTOUT_WIDTH, BEZEL_CUTOUT_HEIGHT * (4 / 3));
export const CRT_SCREEN_HEIGHT = CRT_SCREEN_WIDTH * (3 / 4);

/**
 * Layer used to exclude the CRT glass from the key spotlight's direct
 * illumination — CLAUDE.md §3.5 "CRT glass: no hot specular glare" (Phase
 * 2f). The main camera enables both layer 0 (everything) and this layer;
 * only the key light is restricted to layer 0, so the glass (this layer
 * only) renders and still picks up ambient/environment reflections, just
 * never a direct specular hot-spot from the key.
 */
export const NO_KEY_LIGHT_LAYER = 1;

// Keyboard + mouse, in front of the tower/CRT
export const KEYBOARD_WIDTH = 0.46;
export const KEYBOARD_DEPTH = 0.16;
export const KEYBOARD_HEIGHT = 0.03;
export const KEY_SIZE = 0.016;
export const KEY_GAP = 0.004;
export const KEY_HEIGHT = 0.008;

export const MOUSE_LENGTH = 0.11;
export const MOUSE_WIDTH = 0.06;
export const MOUSE_HEIGHT = 0.035;

/** Gap between tower and CRT, and between the setup and the keyboard in front. */
export const RIG_GAP = 0.03;
export const KEYBOARD_GAP = 0.08;
