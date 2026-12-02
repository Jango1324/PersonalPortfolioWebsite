/** Gate idle animation (waveforms, flicker, servo pan, smoke, LED pulse) — CLAUDE.md §3. */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
