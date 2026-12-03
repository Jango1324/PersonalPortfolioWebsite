import { useEffect } from 'react';
import { useAppStore } from '../../state/store';
import type { PartId } from '../../data/types';

/** The 6 clickable project parts, in a sensible tab order — CLAUDE.md §3 "Open it up path":
 * "Tab/Shift+Tab cycles parts, Enter opens". */
const CLICKABLE_PARTS: PartId[] = ['motherboard', 'ram', 'heatsinkFan', 'soundCard', 'gpu', 'psu'];

/**
 * Tab/Shift+Tab cycles `hoveredPart` through the clickable interior parts
 * and Enter opens whichever is currently hovered — only while `mode ===
 * 'open'`, so it never steals Tab from the rest of the page's chrome.
 * Esc already reverses via `Landing.tsx`'s existing handler; touch
 * double-tap already works via `Hotspot.tsx`'s own armed-tap state — this
 * hook only adds the keyboard path, which didn't exist before Phase 6.
 */
export function useInteriorKeyboardNav(active: boolean): void {
  useEffect(() => {
    if (!active) return undefined;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const current = useAppStore.getState().hoveredPart;
        const currentIndex = current ? CLICKABLE_PARTS.indexOf(current) : -1;
        const step = e.shiftKey ? -1 : 1;
        const nextIndex = (currentIndex + step + CLICKABLE_PARTS.length) % CLICKABLE_PARTS.length;
        useAppStore.getState().setHoveredPart(CLICKABLE_PARTS[nextIndex]);
      } else if (e.key === 'Enter') {
        const { hoveredPart, focusPart } = useAppStore.getState();
        if (hoveredPart && CLICKABLE_PARTS.includes(hoveredPart)) {
          focusPart(hoveredPart);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active]);
}
