/**
 * Per-part exploded offsets/timing windows for the tower's internals —
 * CLAUDE.md §3 "Open it up path" (Phase 2f's **compact** explode): each
 * part moves only ~1-1.5× its own size along a clean axis from its
 * assembled position, tight enough that the assembly still reads as one
 * recognisable PC-shaped cluster rather than a wide scattershot spread
 * (the original Phase 2d/2e-A offsets below, 0.26-0.72, were 1.5-3.5× the
 * tower's own 0.2-0.45m dimensions — several times too generous for parts
 * this small). Offsets are in the tower's own local space (before the
 * tower's extra ¾-view yaw is applied), so "out" reads consistently
 * relative to the case regardless of which way it's turned.
 *
 * `window` is the [start, end] slice of the shared 0..1 explode progress
 * this part animates across — staggering comes from giving each part a
 * different window, not from separate tweens, so reassembly (playing the
 * same progress back to 0) is automatically the exact reverse.
 */
export interface ExplodeStep {
  offset: [number, number, number];
  window: [number, number];
}

/** Just past the case's own edge, fully opaque — CLAUDE.md §3 "the side panel slides just past
 * the left edge of the case (not a huge slab across the screen)" (Phase 2f). */
export const SIDE_PANEL_EXPLODE: ExplodeStep = { offset: [0.14, 0.02, -0.05], window: [0.22, 0.52] };
/** A neat row beside the panel, not far beyond it — CLAUDE.md §3 "the thumbscrews hover in a
 * neat row beside it" (Phase 2f). */
export const THUMBSCREW_EXPLODE: ExplodeStep = { offset: [0.19, 0, -0.05], window: [0.15, 0.38] };

export const PART_EXPLODE: Record<string, ExplodeStep> = {
  motherboard: { offset: [0, 0, 0], window: [0, 1] },
  psu: { offset: [0.12, 0.16, 0.05], window: [0.4, 0.7] },
  heatsinkFan: { offset: [-0.04, 0.14, 0.16], window: [0.45, 0.75] },
  ram: { offset: [-0.16, 0.03, 0.04], window: [0.5, 0.8] },
  soundCard: { offset: [0.11, -0.14, -0.06], window: [0.55, 0.85] },
  gpu: { offset: [-0.12, -0.13, 0.08], window: [0.45, 0.75] },
  hdd: { offset: [0.16, -0.03, 0.1], window: [0.5, 0.8] },
  cdromDrive: { offset: [0.03, 0.17, -0.07], window: [0.42, 0.72] },
  floppyDrive: { offset: [0.03, -0.17, -0.05], window: [0.48, 0.78] },
  ribbonCables: { offset: [-0.14, -0.04, -0.09], window: [0.55, 0.85] },
};

export function remap01(value: number, start: number, end: number): number {
  if (end === start) return value >= end ? 1 : 0;
  const t = (value - start) / (end - start);
  return Math.min(1, Math.max(0, t));
}
