import {
  TOWER_WIDTH,
  TOWER_HEIGHT,
  TOWER_DEPTH,
  CRT_WIDTH,
  CRT_HEIGHT,
  CRT_STAND_HEIGHT,
  CRT_DEPTH,
  KEYBOARD_DEPTH,
  MOUSE_LENGTH,
  MOUSE_WIDTH,
  RIG_GAP,
} from './constants';

/**
 * The PC's bounding box, computed analytically from the same layout numbers
 * PC.tsx uses to place the tower/CRT/keyboard/mouse — CLAUDE.md §3
 * "Framing": "computed from the bounding box, not eyeballed". Evaluated
 * once here (not queried live via `Box3.setFromObject`) because the PC
 * group's live world matrix is constantly in motion (idle bob/sway, facing,
 * entrance) — measuring it live would mean the framing drifts with whatever
 * pose happened to be current when it ran. These numbers describe the
 * static geometry itself, not a momentary pose.
 */
const TOWER_X = -(CRT_WIDTH / 2 + RIG_GAP + TOWER_WIDTH / 2);
const TOWER_Z = -0.02;
const KEYBOARD_X = -0.13;
const KEYBOARD_Z = 0.3;
const MOUSE_X = 0.12;
const MOUSE_Z = 0.3;
const PAD_WIDTH = MOUSE_WIDTH * 2.6;
const PAD_LENGTH = MOUSE_LENGTH * 2.3;
const KEYBOARD_TOTAL_WIDTH = 0.506; // MAIN_WIDTH + BLOCK_GAP + NUMPAD_WIDTH + 0.03, from Keyboard.tsx
/** CRT body height above its stand, including a little clearance for the webcam clipped on top. */
const CRT_BODY_HEIGHT = CRT_HEIGHT + 0.015 + 0.05;

const minX = Math.min(TOWER_X - TOWER_WIDTH / 2, KEYBOARD_X - KEYBOARD_TOTAL_WIDTH / 2, MOUSE_X - PAD_WIDTH / 2, -CRT_WIDTH / 2);
const maxX = Math.max(TOWER_X + TOWER_WIDTH / 2, KEYBOARD_X + KEYBOARD_TOTAL_WIDTH / 2, MOUSE_X + PAD_WIDTH / 2, CRT_WIDTH / 2);
const minY = 0;
const maxY = Math.max(TOWER_HEIGHT, CRT_STAND_HEIGHT + CRT_BODY_HEIGHT);
const minZ = Math.min(TOWER_Z - TOWER_DEPTH / 2, -CRT_DEPTH / 2, KEYBOARD_Z - KEYBOARD_DEPTH / 2, MOUSE_Z - PAD_LENGTH / 2);
const maxZ = Math.max(TOWER_Z + TOWER_DEPTH / 2, CRT_DEPTH / 2, KEYBOARD_Z + KEYBOARD_DEPTH / 2, MOUSE_Z + PAD_LENGTH / 2);

export const PC_BOUNDS = {
  min: [minX, minY, minZ] as [number, number, number],
  max: [maxX, maxY, maxZ] as [number, number, number],
  center: [(minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2] as [number, number, number],
  size: [maxX - minX, maxY - minY, maxZ - minZ] as [number, number, number],
};
