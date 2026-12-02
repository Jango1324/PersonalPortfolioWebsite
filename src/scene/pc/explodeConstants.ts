/**
 * Per-part exploded offsets/timing windows for the tower's internals —
 * CLAUDE.md §3 "Open it up path": a radial CAD-style explode around the
 * motherboard, generously and evenly spaced so parts never overlap on
 * screen. Offsets are in the tower's own local space (before the tower's
 * extra ¾-view yaw is applied), so "out" reads consistently relative to the
 * case regardless of which way it's turned.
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

/** Far left, fully opaque — CLAUDE.md §3 "the side panel moves far left". */
export const SIDE_PANEL_EXPLODE: ExplodeStep = { offset: [0.6, 0.04, -0.12], window: [0.22, 0.52] };
export const THUMBSCREW_EXPLODE: ExplodeStep = { offset: [0.72, 0, -0.12], window: [0.15, 0.38] };

export const PART_EXPLODE: Record<string, ExplodeStep> = {
  motherboard: { offset: [0, 0, 0], window: [0, 1] },
  psu: { offset: [0.3, 0.42, 0.14], window: [0.4, 0.7] },
  heatsinkFan: { offset: [-0.08, 0.36, 0.42], window: [0.45, 0.75] },
  ram: { offset: [-0.42, 0.06, 0.08], window: [0.5, 0.8] },
  soundCard: { offset: [0.26, -0.36, -0.14], window: [0.55, 0.85] },
  gpu: { offset: [-0.3, -0.34, 0.2], window: [0.45, 0.75] },
  hdd: { offset: [0.42, -0.06, 0.26], window: [0.5, 0.8] },
  cdromDrive: { offset: [0.06, 0.46, -0.18], window: [0.42, 0.72] },
  floppyDrive: { offset: [0.06, -0.46, -0.12], window: [0.48, 0.78] },
  ribbonCables: { offset: [-0.36, -0.1, -0.24], window: [0.55, 0.85] },
};

export function remap01(value: number, start: number, end: number): number {
  if (end === start) return value >= end ? 1 : 0;
  const t = (value - start) / (end - start);
  return Math.min(1, Math.max(0, t));
}
