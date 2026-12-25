import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../state/store';
import { getPartContent, CASE_PART_ORDER } from '../data/partContent';
import type { PartId } from '../data/types';
import ProjectDetail from './ProjectDetail';
import MicroDemo from './demos/MicroDemo';
import styles from './ProjectPanel.module.css';

const FOCUSABLE_SELECTOR = 'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])';

/**
 * Slide-in panel shown in `focus` mode — CLAUDE.md §3 "Open it up path": "click eases the camera
 * closer to the part and opens the project panel". Phase 6b: now a real, useful panel (title,
 * role, dates, summary, "What I built" bullets, Stack/Hardware chips, a per-part micro-demo,
 * media carousel, links, prev/next) built on the shared `ProjectDetail` — the same component
 * the desktop's `MyProjects.tsx` uses — plus a focus trap and a true slide-in/bottom-sheet.
 */
export default function ProjectPanel() {
  const mode = useAppStore((s) => s.mode);
  const focusedPart = useAppStore((s) => s.focusedPart);
  const back = useAppStore((s) => s.back);
  const focusPart = useAppStore((s) => s.focusPart);

  const open = mode === 'focus' && !!focusedPart;
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocusedBeforeOpenRef = useRef<HTMLElement | null>(null);

  // Keep showing the last focused part's content while the panel slides shut (CSS-driven, ~0.35s)
  // instead of snapping blank the instant `focusedPart` clears — only the micro-demo (which reads
  // `mode`/`focusedPart` live via `MicroDemo`) actually stops the moment `back()` is called.
  // Adjusted during render (React's "storing information from previous renders" pattern) rather
  // than in an effect, since this is derived state, not a sync with an external system.
  const [lastPartId, setLastPartId] = useState<PartId | null>(focusedPart);
  if (focusedPart && focusedPart !== lastPartId) {
    setLastPartId(focusedPart);
  }

  const content = lastPartId ? getPartContent(lastPartId) : null;

  // Focus trap — CLAUDE.md working rules / Phase 6b brief: "focus is trapped while open". Moves
  // focus into the panel on open, cycles Tab/Shift+Tab within it, and restores focus to whatever
  // had it before (the 3D hotspot's own focusable proxy, if any) on close.
  useEffect(() => {
    if (!open) return undefined;
    const panel = panelRef.current;
    if (!panel) return undefined;

    lastFocusedBeforeOpenRef.current = document.activeElement as HTMLElement | null;
    // Focus the panel container itself, not the close button: opening via Enter (interior
    // keyboard nav) still has that Enter key's own keyup in flight, and a button freshly
    // focused when that keyup lands gets Chromium's native "Enter-on-a-focused-button" click
    // synthesized on it — instantly closing the panel it just opened. A plain, non-interactive
    // focus target has no such default action to trigger.
    panel.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      lastFocusedBeforeOpenRef.current?.focus?.();
    };
  }, [open]);

  const order = CASE_PART_ORDER;
  const currentIndex = lastPartId ? order.indexOf(lastPartId) : -1;
  const prevId = currentIndex >= 0 ? order[(currentIndex - 1 + order.length) % order.length] : null;
  const nextId = currentIndex >= 0 ? order[(currentIndex + 1) % order.length] : null;

  return (
    <aside
      ref={panelRef}
      tabIndex={-1}
      className={`${styles.panel} ${open ? styles.open : ''}`}
      aria-hidden={!open}
      aria-label={content ? `${content.title} project details` : 'Project details'}
    >
      {content && (
        <>
          <button type="button" className={styles.close} onClick={back} aria-label="Close panel">
            ✕
          </button>
          <div className={styles.scroll}>
            <ProjectDetail
              content={content}
              demo={<MicroDemo partId={lastPartId as PartId} />}
              onPrev={prevId ? () => focusPart(prevId) : undefined}
              onNext={nextId ? () => focusPart(nextId) : undefined}
              prevLabel={prevId ? getPartContent(prevId).title : undefined}
              nextLabel={nextId ? getPartContent(nextId).title : undefined}
            />
            <button type="button" className={styles.back} onClick={back}>
              &larr; Back to the teardown
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
