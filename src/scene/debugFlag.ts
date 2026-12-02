/** `?debug` unlocks free camera controls + the mode/reset HUD readout — CLAUDE.md phase 2 revision. */
export function isDebugMode(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).has('debug');
}
