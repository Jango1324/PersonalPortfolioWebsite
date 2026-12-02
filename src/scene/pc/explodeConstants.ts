/**
 * Per-part exploded offsets/timing windows for the tower's internals —
 * CLAUDE.md §3 "Open it up path": a SolidWorks-style exploded assembly,
 * staggered along clean axes. Offsets are in the tower's own local space
 * (before the tower's extra ¾-view yaw is applied), so "out" reads
 * consistently relative to the case regardless of which way it's turned.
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

export const SIDE_PANEL_EXPLODE: ExplodeStep = { offset: [0.22, 0, 0], window: [0.25, 0.55] };
export const THUMBSCREW_EXPLODE: ExplodeStep = { offset: [0.3, 0, 0], window: [0.18, 0.4] };

export const PART_EXPLODE: Record<string, ExplodeStep> = {
  psu: { offset: [0, 0.22, 0], window: [0.4, 0.7] },
  heatsinkFan: { offset: [0, 0, 0.22], window: [0.45, 0.75] },
  motherboard: { offset: [0, 0, 0], window: [0, 1] },
  ram: { offset: [-0.16, 0.05, 0], window: [0.5, 0.8] },
  soundCard: { offset: [0, -0.04, -0.2], window: [0.55, 0.85] },
  hdd: { offset: [0.05, 0.12, 0.18], window: [0.42, 0.72] },
  cdromDrive: { offset: [0, 0.05, 0.3], window: [0.42, 0.72] },
  floppyDrive: { offset: [0, -0.1, 0.3], window: [0.46, 0.76] },
  gpu: { offset: [-0.12, -0.06, 0.1], window: [0.5, 0.8] },
  ribbonCables: { offset: [-0.08, 0.02, 0.05], window: [0.55, 0.85] },
};

/** When each project part's leader-line label fades in during the explode. */
export const LABEL_WINDOW: [number, number] = [0.78, 1];

export function remap01(value: number, start: number, end: number): number {
  if (end === start) return value >= end ? 1 : 0;
  const t = (value - start) / (end - start);
  return Math.min(1, Math.max(0, t));
}
