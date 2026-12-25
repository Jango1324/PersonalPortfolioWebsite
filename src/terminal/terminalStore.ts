import { create } from 'zustand';
import { useAppStore } from '../state/store';
import { playBootChime, playHddClick } from '../audio/sfx';
import { plain, type Line } from './line';
import { DEFAULT_THEME, THEMES } from './themes';
import { listDir } from './fakeFs';
import { COMMAND_REGISTRY, COMMAND_NAMES, unknownCommand } from './commands';
import { composeNeofetch } from './commands/system';
import {
  generateMatrixFrame,
  createSnakeState,
  stepSnake,
  turnSnake,
  renderSnakeFrame,
  type SnakeState,
} from './liveModes';

/**
 * Shared terminal state/engine — CLAUDE.md §5: used by both the in-CRT canvas renderer
 * (`useCrtTerminalTexture.ts`) and the plain-text DOM fallback / desktop Terminal app
 * (`TerminalView.tsx`), so command logic lives once. Output is a `Line[]` (rich spans, see
 * `line.ts`) rather than a plain string, so colour (themes, the neofetch logo, matrix/snake)
 * works identically in both renderers.
 */

const THEME_STORAGE_KEY = 'zhangiros:theme';

function readStoredTheme(): string {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    return v && THEMES[v] ? v : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

function writeStoredTheme(name: string): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, name);
  } catch {
    // ignore — private mode / disabled storage
  }
}

type LiveMode = 'none' | 'matrix' | 'snake';

interface TerminalState {
  lines: Line[];
  input: string;
  cwd: string;
  themeName: string;
  crtOn: boolean;
  plainTextMode: boolean;
  history: string[];
  historyIndex: number | null;
  bootStarted: boolean;
  bootDone: boolean;
  liveMode: LiveMode;
  liveFrame: Line[];
  snakeState: SnakeState | null;

  setInput: (value: string) => void;
  submit: () => void;
  togglePlainTextMode: () => void;
  reset: () => void;
  ensureBooted: () => void;

  historyUp: () => void;
  historyDown: () => void;
  autocomplete: () => void;

  /** Routes a keypress to whichever live mode is active (matrix: any key exits; snake: arrows
   * steer, q/Escape quits). Returns true if the key was consumed (caller should not also treat
   * it as normal text input). */
  handleLiveKey: (key: string) => boolean;
}

let liveIntervalId: ReturnType<typeof setInterval> | null = null;
let bootTimeouts: ReturnType<typeof setTimeout>[] = [];

function stopLiveInterval() {
  if (liveIntervalId !== null) {
    clearInterval(liveIntervalId);
    liveIntervalId = null;
  }
}

function clearBootTimeouts() {
  bootTimeouts.forEach(clearTimeout);
  bootTimeouts = [];
}

const INITIAL_LINES: Line[] = [];

export const useTerminalStore = create<TerminalState>((set, get) => ({
  lines: INITIAL_LINES,
  input: '',
  cwd: '/',
  themeName: readStoredTheme(),
  crtOn: true,
  plainTextMode: false,
  history: [],
  historyIndex: null,
  bootStarted: false,
  bootDone: false,
  liveMode: 'none',
  liveFrame: [],
  snakeState: null,

  setInput: (value) => set({ input: value }),

  ensureBooted: () => {
    if (get().bootStarted) return;
    set({ bootStarted: true, lines: [] });

    const append = (...newLines: Line[]) => set((s) => ({ lines: [...s.lines, ...newLines] }));
    const setLastLine = (line: Line) =>
      set((s) => ({ lines: [...s.lines.slice(0, -1), line] }));

    const steps: { delay: number; run: () => void }[] = [
      { delay: 100, run: () => append(plain('ZH-486 BIOS v2.3 — (C) 1998 Zhangir Systems')) },
      { delay: 220, run: () => append(plain('CPU: EE-2029 @ 100% effort')) },
      {
        delay: 180,
        run: () => {
          playHddClick();
          append(plain('Memory Test: 65536K OK'));
        },
      },
      {
        delay: 220,
        run: () => {
          playHddClick();
          append(plain('Detecting IDE drives... OK'));
        },
      },
      { delay: 260, run: () => append(plain('')) },
      { delay: 180, run: () => append(plain('ZhangirOS 1.0 tty1', '#39ff88')) },
      { delay: 220, run: () => append(plain('')) },
      { delay: 150, run: () => append(plain('')) }, // placeholder, overwritten by the typed login line below
    ];

    let t = 0;
    for (const step of steps) {
      t += step.delay;
      bootTimeouts.push(setTimeout(step.run, t));
    }

    // Auto-typed "login: guest" — reveals one character at a time into the placeholder line.
    const loginText = 'login: guest';
    for (let i = 0; i <= loginText.length; i++) {
      t += 45;
      bootTimeouts.push(
        setTimeout(() => setLastLine(plain(loginText.slice(0, i) + (i < loginText.length ? '_' : ''))), t),
      );
    }

    t += 300;
    bootTimeouts.push(
      setTimeout(
        () =>
          append(
            plain(''),
            plain('Welcome to ZhangirOS 1.0.'),
            plain('Last login: just now from 127.0.0.1', '#7fa38c'),
            plain(''),
          ),
        t,
      ),
    );

    t += 250;
    bootTimeouts.push(
      setTimeout(() => {
        playBootChime();
        append(...composeNeofetch(), plain(''));
        set({ bootDone: true });
      }, t),
    );
  },

  submit: () => {
    const { input, lines, cwd, themeName, crtOn, plainTextMode, history, bootDone } = get();
    if (!bootDone) return; // ignore input while booting, same as a real console
    const raw = input.trim();
    const promptPath = cwd === '/' ? '~' : cwd;
    set({ input: '', historyIndex: null });
    if (raw === '') {
      set({ lines: [...lines, [{ text: `guest@zos:${promptPath}$ ` }]] });
      return;
    }

    const promptLine: Line = [{ text: `guest@zos:${promptPath}$ `, color: '#39ff88' }, { text: raw }];
    const tokens = raw.split(/\s+/);
    const name = tokens[0].toLowerCase();
    const args = tokens.slice(1);
    const handler = COMMAND_REGISTRY[name];

    const env = {
      args,
      raw,
      cwd,
      history,
      themeName,
      crtOn,
      plainTextMode,
      setCwd: (path: string) => set({ cwd: path }),
      setTheme: (nameArg: string) => {
        if (!THEMES[nameArg]) return false;
        writeStoredTheme(nameArg);
        set({ themeName: nameArg });
        return true;
      },
      setCrtOn: (on: boolean) => set({ crtOn: on }),
      openDesktop: () => useAppStore.getState().openDesktop(),
      // `openUp()` branches on the current mode (CLAUDE.md §4) — from `terminal`/`desktop` it
      // goes straight to `opening`, skipping the pointless re-face `idle` would need.
      openHardware: () => useAppStore.getState().openUp(),
      exitTerminal: () => useAppStore.getState().exit(),
    };

    // Easter eggs with their own real-time loop instead of a one-shot response.
    if (name === 'matrix') {
      stopLiveInterval();
      set({
        liveMode: 'matrix',
        liveFrame: generateMatrixFrame(),
        lines: [...lines, promptLine],
        history: [...history, raw].slice(-50),
      });
      liveIntervalId = setInterval(() => set({ liveFrame: generateMatrixFrame() }), 150);
      return;
    }
    if (name === 'snake') {
      stopLiveInterval();
      const snakeState = createSnakeState();
      set({
        liveMode: 'snake',
        snakeState,
        liveFrame: renderSnakeFrame(snakeState),
        lines: [...lines, promptLine],
        history: [...history, raw].slice(-50),
      });
      liveIntervalId = setInterval(() => {
        const current = get().snakeState;
        if (!current || !current.alive) return;
        const next = stepSnake(current);
        set({ snakeState: next, liveFrame: renderSnakeFrame(next) });
        if (!next.alive) stopLiveInterval();
      }, 160);
      return;
    }

    const result = (handler ?? unknownCommand)(env);

    // Leaving the terminal entirely (power off, or handing off to the case-opening flow) —
    // reset so the next `poweringOn` boots fresh instead of resuming last session's scrollback.
    if (name === 'exit' || name === 'shutdown' || name === 'hardware') {
      get().reset();
      return;
    }

    const newHistory = [...history, raw].slice(-50);

    if (result.clear) {
      set({ lines: result.lines, history: newHistory });
    } else {
      set({ lines: [...lines, promptLine, ...result.lines], history: newHistory });
    }
  },

  togglePlainTextMode: () => set((s) => ({ plainTextMode: !s.plainTextMode })),

  reset: () => {
    stopLiveInterval();
    clearBootTimeouts();
    set({
      lines: INITIAL_LINES,
      input: '',
      cwd: '/',
      history: [],
      historyIndex: null,
      bootStarted: false,
      bootDone: false,
      liveMode: 'none',
      liveFrame: [],
      snakeState: null,
    });
  },

  historyUp: () => {
    const { history, historyIndex } = get();
    if (history.length === 0) return;
    const nextIndex = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
    set({ historyIndex: nextIndex, input: history[nextIndex] });
  },

  historyDown: () => {
    const { history, historyIndex } = get();
    if (historyIndex === null) return;
    const nextIndex = historyIndex + 1;
    if (nextIndex >= history.length) {
      set({ historyIndex: null, input: '' });
    } else {
      set({ historyIndex: nextIndex, input: history[nextIndex] });
    }
  },

  autocomplete: () => {
    const { input, cwd, lines } = get();
    const spaceIdx = input.indexOf(' ');
    const appendHint = (text: string) => set({ lines: [...lines, plain(text, '#7fa38c')] });

    if (spaceIdx === -1) {
      if (!input) return;
      const matches = COMMAND_NAMES.filter((n) => n.startsWith(input.toLowerCase()));
      if (matches.length === 1) set({ input: matches[0] + ' ' });
      else if (matches.length > 1) appendHint(matches.join('  '));
      return;
    }

    const cmd = input.slice(0, spaceIdx).toLowerCase();
    const argPrefix = input.slice(spaceIdx + 1);
    if (!['cd', 'cat', 'ls', 'open'].includes(cmd)) return;
    const listing = listDir(cwd, false);
    const names = listing?.names ?? [];
    const matches = names.filter((n) => n.startsWith(argPrefix));
    if (matches.length === 1) set({ input: `${cmd} ${matches[0]}` });
    else if (matches.length > 1) appendHint(matches.join('  '));
  },

  handleLiveKey: (key) => {
    const { liveMode, snakeState } = get();
    if (liveMode === 'none') return false;

    if (liveMode === 'matrix') {
      stopLiveInterval();
      set((s) => ({ liveMode: 'none', liveFrame: [], lines: [...s.lines, plain('exited matrix mode.')] }));
      return true;
    }

    if (liveMode === 'snake') {
      if (!snakeState) return true;
      if (!snakeState.alive) {
        stopLiveInterval();
        set((s) => ({
          liveMode: 'none',
          liveFrame: [],
          snakeState: null,
          lines: [...s.lines, plain(`snake: final score ${snakeState.score}.`)],
        }));
        return true;
      }
      if (key === 'q' || key === 'Escape') {
        stopLiveInterval();
        set((s) => ({
          liveMode: 'none',
          liveFrame: [],
          snakeState: null,
          lines: [...s.lines, plain(`snake: quit — score ${snakeState.score}.`)],
        }));
        return true;
      }
      const dir =
        key === 'ArrowUp' ? { x: 0, y: -1 } :
        key === 'ArrowDown' ? { x: 0, y: 1 } :
        key === 'ArrowLeft' ? { x: -1, y: 0 } :
        key === 'ArrowRight' ? { x: 1, y: 0 } :
        null;
      if (dir) {
        const next = turnSnake(snakeState, dir);
        set({ snakeState: next, liveFrame: renderSnakeFrame(next) });
      }
      return true;
    }
    return false;
  },
}));
