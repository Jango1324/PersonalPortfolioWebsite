import type { Line } from '../line';

/** Everything a command handler can read or trigger — CLAUDE.md §5. Handlers are pure-ish
 * functions; all side effects (cwd, theme, mode changes) go through these callbacks so
 * `terminalStore.ts` stays the single place that actually mutates state. */
export interface CommandEnv {
  args: string[];
  raw: string;
  cwd: string;
  history: string[];
  themeName: string;
  crtOn: boolean;
  plainTextMode: boolean;
  setCwd: (path: string) => void;
  setTheme: (name: string) => boolean;
  setCrtOn: (on: boolean) => void;
  /** `startx`/`desktop`/`win` — CLAUDE.md §5 Phase 4 addition, hands off to `mode: 'desktop'`. */
  openDesktop: () => void;
  /** `hardware` — exits the terminal into the case-opening ("Open it up") flow. */
  openHardware: () => void;
  /** `exit`/`shutdown` — powers off back to the idle PC. */
  exitTerminal: () => void;
}

export interface CommandResult {
  lines: Line[];
  /** `clear`/`Ctrl+L` — wipes scrollback instead of appending. */
  clear?: boolean;
}

export type CommandHandler = (env: CommandEnv) => CommandResult;

export function out(lines: Line[]): CommandResult {
  return { lines };
}

export function clearScreen(lines: Line[] = []): CommandResult {
  return { lines, clear: true };
}
