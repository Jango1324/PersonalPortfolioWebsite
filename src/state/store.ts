import { create } from 'zustand';
import type { PartId } from '../data/types';

export type Mode =
  | 'loading'
  | 'idle'
  | 'facing'
  | 'poweringOn'
  | 'booting'
  | 'terminal'
  | 'exploding'
  | 'exploded'
  | 'focus';

/** Which chain `facing` continues into once its rotation finishes — set by `powerOn()`/`openUp()`. */
export type FacingTarget = 'power' | 'open' | null;

/** Modes where input is ignored and idle motion stays paused — CLAUDE.md §4. */
const TRANSIENT_MODES: Mode[] = ['facing', 'poweringOn', 'booting', 'exploding'];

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
  /** The part currently under the pointer in the exploded view, if any — CLAUDE.md §3 "Open it up path": drives the CAD callout and the ~40% dim on every other part. Not persisted across modes. */
  hoveredPart: PartId | null;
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
  /** Exploded -> focus. No-ops unless currently exploded. */
  focusPart: (id: PartId) => void;
  setHoveredPart: (id: PartId | null) => void;
  /** focus -> exploded; exploded -> idle (reassemble); terminal/poweringOn/booting -> idle (same as exit). */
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
   * rotation tween completes, and advances `poweringOn`/`exploding` into
   * their settled next mode once their tween completes.
   */
  _advanceAfterFacing: () => void;
  _advanceAfterPoweringOn: () => void;
  _advanceAfterExploding: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  mode: 'idle',
  focusedPart: null,
  hoveredPart: null,
  facingTarget: null,
  soundOn: readStoredSoundPref(),
  introComplete: false,

  powerOn: () => {
    if (get().mode !== 'idle') return;
    set({ mode: 'facing', facingTarget: 'power' });
  },

  openUp: () => {
    if (get().mode !== 'idle') return;
    set({ mode: 'facing', facingTarget: 'open' });
  },

  focusPart: (id) => {
    if (get().mode !== 'exploded') return;
    set({ mode: 'focus', focusedPart: id, hoveredPart: null });
  },

  setHoveredPart: (id) => set({ hoveredPart: id }),

  back: () => {
    const { mode } = get();
    if (TRANSIENT_MODES.includes(mode)) return;
    if (mode === 'focus') {
      set({ mode: 'exploded', focusedPart: null });
    } else if (mode === 'exploded') {
      set({ mode: 'idle', facingTarget: null, hoveredPart: null });
    } else if (mode === 'terminal') {
      set({ mode: 'idle', facingTarget: null });
    }
  },

  exit: () => {
    const { mode } = get();
    if (mode === 'terminal' || mode === 'booting' || mode === 'poweringOn') {
      set({ mode: 'idle', facingTarget: null });
    }
  },

  reset: () => set({ mode: 'idle', focusedPart: null, facingTarget: null, hoveredPart: null }),

  toggleSound: () => {
    const next = !get().soundOn;
    writeStoredSoundPref(next);
    set({ soundOn: next });
  },

  completeIntro: () => set({ introComplete: true }),

  _advanceAfterFacing: () => {
    const { mode, facingTarget } = get();
    if (mode !== 'facing') return;
    set({ mode: facingTarget === 'power' ? 'poweringOn' : 'exploding' });
  },

  _advanceAfterPoweringOn: () => {
    if (get().mode !== 'poweringOn') return;
    // Phase 2d plays the LED/CRT-warm + camera-dolly beat as one continuous tween; Phase 3
    // inserts a real pause at 'booting' for the BIOS POST sequence. For now jump straight
    // through to 'terminal' once that tween completes.
    set({ mode: 'booting' });
    set({ mode: 'terminal' });
  },

  _advanceAfterExploding: () => {
    if (get().mode !== 'exploding') return;
    set({ mode: 'exploded' });
  },
}));
