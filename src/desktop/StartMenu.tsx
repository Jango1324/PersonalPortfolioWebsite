import type { RefObject } from 'react';
import { useDesktopStore } from './desktopStore';
import { APPS } from './appRegistry';
import styles from './StartMenu.module.css';

/** The Start menu — CLAUDE.md §5 Phase 4. "Shut Down" is the desktop's only way out (no explicit
 * "back to terminal" — see `Desktop.tsx`), matching how a real OS works. `menuRef` is forwarded to
 * the root element so `Desktop.tsx`'s outside-click handler can tell a click on a menu item from
 * a click outside the menu — closing on every pointerdown that bubbles up here (the previous
 * approach) unmounts the menu before the item's own onClick ever fires. */
export default function StartMenu({ onShutDown, menuRef }: { onShutDown: () => void; menuRef: RefObject<HTMLDivElement | null> }) {
  const openWindow = useDesktopStore((s) => s.openWindow);
  const closeStartMenu = useDesktopStore((s) => s.closeStartMenu);

  const open = (app: (typeof APPS)[number]) => {
    openWindow({ id: app.id, title: app.title, icon: app.icon, component: app.component, w: app.w, h: app.h });
    closeStartMenu();
  };

  return (
    <div ref={menuRef} className={styles.menu}>
      {APPS.map((app) => (
        <button key={app.id} type="button" className={styles.item} onClick={() => open(app)}>
          {app.icon}
          {app.title}
        </button>
      ))}
      <div className={styles.separator} />
      <button
        type="button"
        className={styles.item}
        onClick={() => {
          closeStartMenu();
          onShutDown();
        }}
      >
        Shut Down…
      </button>
    </div>
  );
}
