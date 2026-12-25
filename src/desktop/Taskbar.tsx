import { useEffect, useState, type RefObject } from 'react';
import { useDesktopStore } from './desktopStore';
import { APPS } from './appRegistry';
import styles from './Taskbar.module.css';

/** The ZhangirOS 98 taskbar — Start button (phosphor green badge, tying the desktop back to the
 * site's terminal brand instead of a copied Windows blue), open-window buttons, and a clock.
 * CLAUDE.md §5 Phase 4. `startButtonRef` lets `Desktop.tsx`'s outside-click handler exclude this
 * button, so toggling the Start menu open doesn't immediately re-close it. */
export default function Taskbar({ startButtonRef }: { startButtonRef: RefObject<HTMLButtonElement | null> }) {
  const windows = useDesktopStore((s) => s.windows);
  const toggleStartMenu = useDesktopStore((s) => s.toggleStartMenu);
  const startMenuOpen = useDesktopStore((s) => s.startMenuOpen);
  const focusWindow = useDesktopStore((s) => s.focusWindow);
  const minimizeWindow = useDesktopStore((s) => s.minimizeWindow);
  const restoreWindow = useDesktopStore((s) => s.restoreWindow);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const topZ = Math.max(0, ...windows.map((w) => w.zIndex));

  return (
    <div className={styles.taskbar}>
      <button
        ref={startButtonRef}
        type="button"
        className={styles.startButton}
        onClick={toggleStartMenu}
        aria-pressed={startMenuOpen}
      >
        <span className={styles.startBadge}>⟡</span> Start
      </button>
      <div className={styles.divider} />
      <div className={styles.taskButtons}>
        {windows.map((w) => {
          const app = APPS.find((a) => a.id === w.id);
          const active = !w.minimized && w.zIndex === topZ;
          return (
            <button
              key={w.id}
              type="button"
              className={`${styles.taskButton} ${active ? styles.taskButtonActive : ''}`}
              onClick={() => (w.minimized ? restoreWindow(w.id) : active ? minimizeWindow(w.id) : focusWindow(w.id))}
            >
              {app?.title ?? w.title}
            </button>
          );
        })}
      </div>
      <div className={styles.clock}>
        {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </div>
    </div>
  );
}
