/**
 * Shared timing/angles for the tower's door-opening sequence — CLAUDE.md §3
 * "Open it up path" (Phase 6, replacing the earlier radial-explode
 * offsets): thumbscrews spin out and vanish, then the side panel swings
 * open on its rear edge like a hinged door. Every internal part stays at
 * its fixed assembled position (`Tower.tsx`) — nothing here moves a part,
 * only the panel/screws and (via `sceneConstants.ts`) the camera.
 *
 * `window` is the [start, end] slice of the shared 0..1 `caseOpen` progress
 * each beat animates across — staggering comes from giving each beat a
 * different window, not a separate tween, so closing (playing the same
 * progress back to 0) is automatically the exact reverse.
 */

/** 2-3 thumbscrews spin on their own axis, pop out a touch, then fade fully away. */
export const THUMBSCREW_WINDOW: [number, number] = [0.05, 0.3];
/** A small per-screw stagger within the shared window so they pop one after another. */
export const THUMBSCREW_STAGGER = 0.05;
export const THUMBSCREW_SPIN_TURNS = 3;
export const THUMBSCREW_POP_DISTANCE = 0.012;

/** The door swings open only once the screws are mostly clear. */
export const PANEL_WINDOW: [number, number] = [0.3, 0.65];
/** Full open angle (radians) — a real hinge swing, not a slide. */
export const PANEL_MAX_DOOR_ANGLE = (100 * Math.PI) / 180;

export function remap01(value: number, start: number, end: number): number {
  if (end === start) return value >= end ? 1 : 0;
  const t = (value - start) / (end - start);
  return Math.min(1, Math.max(0, t));
}
