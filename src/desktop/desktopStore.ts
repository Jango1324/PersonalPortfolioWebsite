import { create } from 'zustand';
import type { ComponentType, ReactNode } from 'react';

/**
 * A tiny window manager for "ZhangirOS 98" (CLAUDE.md §5 Phase 4, `startx`) — open windows keyed
 * by id, each a plain DOM `<div>` positioned absolutely inside `Desktop.tsx` and dragged by its
 * own title bar (`Window.tsx`). No drag-and-drop dependency: a single window is ever dragged at
 * once, so a plain pointerdown/pointermove/pointerup pair on `window` is simpler and lighter
 * than pulling in a DnD library for this.
 */
export interface DesktopWindow {
  id: string;
  title: string;
  icon: ReactNode;
  component: ComponentType;
  x: number;
  y: number;
  w: number;
  h: number;
  zIndex: number;
  minimized: boolean;
}

interface DesktopState {
  windows: DesktopWindow[];
  nextZ: number;
  startMenuOpen: boolean;

  openWindow: (win: Omit<DesktopWindow, 'x' | 'y' | 'zIndex' | 'minimized'> & { x?: number; y?: number }) => void;
  closeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  moveWindow: (id: string, x: number, y: number) => void;
  minimizeWindow: (id: string) => void;
  restoreWindow: (id: string) => void;
  toggleStartMenu: () => void;
  closeStartMenu: () => void;
  closeAll: () => void;
}

let cascadeCount = 0;

export const useDesktopStore = create<DesktopState>((set, get) => ({
  windows: [],
  nextZ: 1,
  startMenuOpen: false,

  openWindow: (win) => {
    const existing = get().windows.find((w) => w.id === win.id);
    if (existing) {
      get().focusWindow(win.id);
      if (existing.minimized) get().restoreWindow(win.id);
      return;
    }
    const z = get().nextZ + 1;
    const offset = (cascadeCount++ % 6) * 28;
    set((s) => ({
      windows: [
        ...s.windows,
        {
          ...win,
          x: win.x ?? 80 + offset,
          y: win.y ?? 60 + offset,
          zIndex: z,
          minimized: false,
        },
      ],
      nextZ: z,
    }));
  },

  closeWindow: (id) => set((s) => ({ windows: s.windows.filter((w) => w.id !== id) })),

  focusWindow: (id) => {
    const z = get().nextZ + 1;
    set((s) => ({
      windows: s.windows.map((w) => (w.id === id ? { ...w, zIndex: z } : w)),
      nextZ: z,
    }));
  },

  moveWindow: (id, x, y) =>
    set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, x, y } : w)) })),

  minimizeWindow: (id) =>
    set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, minimized: true } : w)) })),

  restoreWindow: (id) => {
    get().focusWindow(id);
    set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, minimized: false } : w)) }));
  },

  toggleStartMenu: () => set((s) => ({ startMenuOpen: !s.startMenuOpen })),
  closeStartMenu: () => set({ startMenuOpen: false }),

  closeAll: () => set({ windows: [], startMenuOpen: false }),
}));
