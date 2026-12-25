import { useDesktopStore } from './desktopStore';
import { APPS } from './appRegistry';
import styles from './StartMenu.module.css';

/** The Start menu — CLAUDE.md §5 Phase 4. "Shut Down" is the desktop's only way out (no explicit
 * "back to terminal" — see `Desktop.tsx`), matching how a real OS works. */
export default function StartMenu({ onShutDown }: { onShutDown: () => void }) {
  const openWindow = useDesktopStore((s) => s.openWindow);
  const closeStartMenu = useDesktopStore((s) => s.closeStartMenu);

  const open = (app: (typeof APPS)[number]) => {
    openWindow({ id: app.id, title: app.title, icon: app.icon, component: app.component, w: app.w, h: app.h });
    closeStartMenu();
  };

  return (
    <div className={styles.menu}>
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
