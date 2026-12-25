import { create } from 'zustand';
import type { PartId } from '../data/types';
import { playDesktopChime } from '../audio/sfx';

export type Mode =
  | 'loading'
  | 'idle'
  | 'facing'
  | 'poweringOn'
  | 'booting'
  | 'terminal'
  | 'desktop'
  | 'opening'
  | 'open'
  | 'focus';

/** Which chain `facing` continues into once its rotation finishes — set by `powerOn()`/`openUp()`. */
export type FacingTarget = 'power' | 'open' | null;

/** Modes where input is ignored and idle motion stays paused — CLAUDE.md §4. */
const TRANSIENT_MODES: Mode[] = ['facing', 'poweringOn', 'booting', 'opening'];

const SOUND_STORAGE_KEY = 'oldlaptop:soundOn';

function readStoredSoundPref(): boolean {
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeStoredSoundPref(value: boolean): void {
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, String(value));
  } catch {
    // localStorage unavailable (private mode, disabled storage, etc.) — ignore.
  }
}

interface AppState {
  mode: Mode;
  focusedPart: PartId | null;
  /** The part currently under the pointer inside the open case, if any — CLAUDE.md §3 "Open it up path": drives the terminal callout and the dim on every other part. Not persisted across modes. */
  hoveredPart: PartId | null;
  /** Which edge-fade choice panel is currently hovered/keyboard-focused on the idle landing, if
   * any — CLAUDE.md §3 "Edge-fade choice panels": drives that panel's own highlight, dims the
   * other side, and turns the PC ~6° toward it (`IntroCamera.ts`'s `usePcIdle`). */
  hoveredChoiceSide: 'power' | 'open' | null;
  facingTarget: FacingTarget;
  soundOn: boolean;
  /**
   * False until the first-load "float down & settle" entrance finishes (or
   * is skipped, or never plays at all) — the overlay headline/buttons fade
   * in only once this flips true. CLAUDE.md §3/§8 "Entrance".
   */
  introComplete: boolean;

  /** Idle -> facing(power). No-ops unless currently idle. */
  powerOn: () => void;
  /** Idle -> facing(open). No-ops unless currently idle. */
  openUp: () => void;
  /** open -> focus, or focus -> focus (Phase 6b prev/next). No-ops otherwise. */
  focusPart: (id: PartId) => void;
  /** terminal -> desktop ("startx" — CLAUDE.md §5 Phase 4). No-ops unless currently terminal. */
  openDesktop: () => void;
  setHoveredPart: (id: PartId | null) => void;
  setHoveredChoiceSide: (side: 'power' | 'open' | null) => void;
  /** focus -> open; open -> idle (close the case); terminal/poweringOn/booting -> idle (same as exit). */
  back: () => void;
  /** terminal/booting/poweringOn -> idle, reversing the power-on chain. Same effect as `back()` from those modes. */
  exit: () => void;
  /** Hard reset to idle — the `?debug` HUD's escape hatch. */
  reset: () => void;
  toggleSound: () => void;
  completeIntro: () => void;

  /**
   * Called by `useModeTransforms` (the GSAP-driving hook), never by UI:
   * advances `facing` into whichever chain it was entered for once the
   * rotation tween completes, and advances `poweringOn`/`opening` into
   * their settled next mode once their tween completes.
   */
  _advanceAfterFacing: () => void;
  _advanceAfterPoweringOn: () => void;
  _advanceAfterOpening: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  mode: 'idle',
  focusedPart: null,
  hoveredPart: null,
  hoveredChoiceSide: null,
  facingTarget: null,
  soundOn: readStoredSoundPref(),
  introComplete: false,

  powerOn: () => {
    if (get().mode !== 'idle') return;
    set({ mode: 'facing', facingTarget: 'power' });
  },

  openUp: () => {
    const mode = get().mode;
    if (mode === 'idle') {
      set({ mode: 'facing', facingTarget: 'open' });
      return;
    }
    // The terminal's `hardware` command (CLAUDE.md §5) switches modes directly, without
    // returning to `idle` first: the PC is already facing the camera (`terminal`'s own
    // `facing` target is 1, same as `facing`/`opening`'s), so re-entering `facing` here would
    // be a no-op tween (target unchanged, 1 -> 1) whose `onReachTarget` never fires — leaving
    // mode stuck. Going straight to `opening` instead is both correct (no re-face needed) and
    // relies only on `powerTarget`/`caseOpenTarget`'s genuine 1->0 / 0->1 transitions.
    if (mode === 'terminal' || mode === 'desktop') {
      set({ mode: 'opening', facingTarget: 'open' });
    }
  },

  focusPart: (id) => {
    const mode = get().mode;
    // Phase 6b adds prev/next inside the project panel itself, which calls this again while
    // already in `focus` (jumping straight from one part's content to another's) — allow that
    // alongside the original `open` -> `focus` entry point. The camera's `FOCUS_CAMERA_OFFSETS`
    // lerp (CameraRig.tsx) just re-targets at the new part's offset; it isn't a dedicated tween
    // between two focus poses, so a prev/next jump reads as a quick snap rather than an eased
    // move — acceptable for now, a future pass could ease between offsets directly.
    if (mode !== 'open' && mode !== 'focus') return;
    set({ mode: 'focus', focusedPart: id, hoveredPart: null });
  },

  openDesktop: () => {
    if (get().mode !== 'terminal') return;
    playDesktopChime();
    set({ mode: 'desktop' });
  },

  setHoveredPart: (id) => set({ hoveredPart: id }),
  setHoveredChoiceSide: (side) => set({ hoveredChoiceSide: side }),

  back: () => {
    const { mode } = get();
    if (TRANSIENT_MODES.includes(mode)) return;
    if (mode === 'focus') {
      set({ mode: 'open', focusedPart: null });
    } else if (mode === 'open') {
      set({ mode: 'idle', facingTarget: null, hoveredPart: null });
    } else if (mode === 'terminal' || mode === 'desktop') {
      set({ mode: 'idle', facingTarget: null });
    }
  },

  exit: () => {
    const { mode } = get();
    if (mode === 'terminal' || mode === 'booting' || mode === 'poweringOn' || mode === 'desktop') {
      set({ mode: 'idle', facingTarget: null });
    }
  },

  reset: () =>
    set({
      mode: 'idle',
      focusedPart: null,
      facingTarget: null,
      hoveredPart: null,
      hoveredChoiceSide: null,
    }),

  toggleSound: () => {
    const next = !get().soundOn;
    writeStoredSoundPref(next);
    set({ soundOn: next });
  },

  completeIntro: () => set({ introComplete: true }),

  _advanceAfterFacing: () => {
    const { mode, facingTarget } = get();
    if (mode !== 'facing') return;
    set({ mode: facingTarget === 'power' ? 'poweringOn' : 'opening' });
  },

  _advanceAfterPoweringOn: () => {
    if (get().mode !== 'poweringOn') return;
    // Phase 2d plays the LED/CRT-warm + camera-dolly beat as one continuous tween; Phase 3
    // inserts a real pause at 'booting' for the BIOS POST sequence. For now jump straight
    // through to 'terminal' once that tween completes.
    set({ mode: 'booting' });
    set({ mode: 'terminal' });
  },

  _advanceAfterOpening: () => {
    if (get().mode !== 'opening') return;
    set({ mode: 'open' });
  },
}));
