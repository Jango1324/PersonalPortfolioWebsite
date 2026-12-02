import { create } from 'zustand';
import { useAppStore } from '../state/store';

/**
 * Shared terminal state/engine — CLAUDE.md §5: used by both the in-CRT
 * canvas renderer (`CrtTerminalTexture.tsx`) and the plain-text DOM fallback
 * (`PlainTextTerminal.tsx`) so command logic lives once. Content is a stub
 * this phase (`help`/`exit`/`shutdown`/`neofetch` placeholder) — Phase 3/4
 * build out the real command set from `src/data`.
 */
interface TerminalState {
  lines: string[];
  input: string;
  /** DOM full-terminal fallback, toggled from the CRT view — CLAUDE.md §3 "Power on path". */
  plainTextMode: boolean;
  setInput: (value: string) => void;
  submit: () => void;
  togglePlainTextMode: () => void;
  reset: () => void;
}

const BOOT_LINES = ['ZHANGIR-OS v1.0', 'login: guest', '', "type 'help' to get started."];

function runCommand(command: string): string[] {
  const trimmed = command.trim().toLowerCase();
  if (trimmed === '') return [];
  if (trimmed === 'help') {
    return ['available commands: help, neofetch, exit, shutdown'];
  }
  if (trimmed === 'neofetch') {
    return ['ZhangirOS — BASc EE @ UBC Okanagan — Kelowna, BC', '(full neofetch ships in Phase 4)'];
  }
  if (trimmed === 'exit' || trimmed === 'shutdown') {
    useAppStore.getState().exit();
    return [];
  }
  return [`command not found: ${trimmed}. Type 'help'.`];
}

export const useTerminalStore = create<TerminalState>((set, get) => ({
  lines: BOOT_LINES,
  input: '',
  plainTextMode: false,

  setInput: (value) => set({ input: value }),

  submit: () => {
    const { input, lines } = get();
    const output = runCommand(input);
    set({ lines: [...lines, `guest@zhangir-os:~$ ${input}`, ...output], input: '' });
  },

  togglePlainTextMode: () => set((s) => ({ plainTextMode: !s.plainTextMode })),

  reset: () => set({ lines: BOOT_LINES, input: '' }),
}));
