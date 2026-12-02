import { create } from 'zustand';
import type { PartId } from '../data/types';

export type Mode =
  | 'loading'
  | 'idle'
  | 'poweringOn'
  | 'booting'
  | 'terminal'
  | 'orbiting'
  | 'unscrewing'
  | 'teardown'
  | 'focus';

const TRANSIENT_MODES: Mode[] = ['poweringOn', 'booting', 'orbiting', 'unscrewing'];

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
  soundOn: boolean;
  /**
   * False until the first-load establishing-shot dolly finishes (or is
   * skipped, or never plays at all) — the overlay headline/buttons fade in
   * only once this flips true. CLAUDE.md §3/§8 "intro camera shot".
   */
  introComplete: boolean;
  /**
   * Enters a transitional mode and plays/reverses its GSAP timeline (wired up in a later phase).
   * No-ops while already mid-transition, per CLAUDE.md §4: "Ignore input while a transition is running."
   */
  powerOn: () => void;
  openUp: () => void;
  focusPart: (id: PartId) => void;
  back: () => void;
  reset: () => void;
  toggleSound: () => void;
  completeIntro: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  mode: 'idle',
  focusedPart: null,
  soundOn: readStoredSoundPref(),
  introComplete: false,

  powerOn: () => {
    if (TRANSIENT_MODES.includes(get().mode)) return;
    if (get().mode !== 'idle') return;
    // TODO(phase 3): drive this via the powerOn GSAP timeline (poweringOn -> booting -> terminal).
    set({ mode: 'poweringOn' });
  },

  openUp: () => {
    if (TRANSIENT_MODES.includes(get().mode)) return;
    if (get().mode !== 'idle') return;
    // TODO(phase 6): drive this via the openUp GSAP timeline (orbiting -> unscrewing -> teardown).
    set({ mode: 'orbiting' });
  },

  focusPart: (id) => {
    if (TRANSIENT_MODES.includes(get().mode)) return;
    if (get().mode !== 'teardown') return;
    set({ mode: 'focus', focusedPart: id });
  },

  back: () => {
    const { mode } = get();
    if (TRANSIENT_MODES.includes(mode)) return;
    if (mode === 'focus') {
      set({ mode: 'teardown', focusedPart: null });
    } else if (mode === 'terminal' || mode === 'teardown') {
      set({ mode: 'idle', focusedPart: null });
    }
  },

  reset: () => set({ mode: 'idle', focusedPart: null }),

  toggleSound: () => {
    const next = !get().soundOn;
    writeStoredSoundPref(next);
    set({ soundOn: next });
  },

  completeIntro: () => set({ introComplete: true }),
}));
