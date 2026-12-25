const FORCE_MODE_KEY = 'oldlaptop:forceMode';

/** Remembers an explicit "Try 3D anyway" choice past the auto-detection below — CLAUDE.md §8
 * "mobile / low-power / reduced-motion fallback". */
export function setForced3D(): void {
  try {
    localStorage.setItem(FORCE_MODE_KEY, '3d');
  } catch {
    // localStorage unavailable (private mode, disabled storage, etc.) — ignore.
  }
}

/** WebGL unavailable, `prefers-reduced-motion`, or a small/low-power touch screen -> Lite mode
 * (`src/fallback/Lite.tsx`) instead of the 3D scene. */
export function shouldUseLite(): boolean {
  try {
    if (localStorage.getItem(FORCE_MODE_KEY) === '3d') return false;
  } catch {
    // ignore
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;

  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const smallScreen = Math.min(window.innerWidth, window.innerHeight) <= 480;
  if (coarsePointer && smallScreen) return true;

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
  } catch {
    return true;
  }

  return false;
}
