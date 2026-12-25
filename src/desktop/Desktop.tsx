import '98.css/dist/98.css';
import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../state/store';
import { useTerminalStore } from '../terminal/terminalStore';
import { useDesktopStore } from './desktopStore';
import { APPS } from './appRegistry';
import DesktopIcon from './DesktopIcon';
import Window from './Window';
import Taskbar from './Taskbar';
import StartMenu from './StartMenu';
import styles from './Desktop.module.css';

/**
 * "ZhangirOS 98" — the desktop opened by the terminal's `startx` command (CLAUDE.md §5 Phase 4).
 * Renders as a full DOM overlay on top of the (now frozen-in-place, see `modeTransforms.ts`) CRT
 * view rather than onto the 3D canvas itself — see the Phase 4 plan's documented rationale: a
 * draggable-window desktop with games can't reasonably be drawn into the canvas-texture terminal
 * and UV-raycast for hit-testing. "Shut Down" is the only way out, same as a real OS — there's no
 * "back to terminal" button; the Terminal app re-opens the same ongoing shell session instead.
 */
export default function Desktop() {
  const mode = useAppStore((s) => s.mode);
  const exit = useAppStore((s) => s.exit);
  const windows = useDesktopStore((s) => s.windows);
  const startMenuOpen = useDesktopStore((s) => s.startMenuOpen);
  const closeStartMenu = useDesktopStore((s) => s.closeStartMenu);
  const openWindow = useDesktopStore((s) => s.openWindow);
  const closeAll = useDesktopStore((s) => s.closeAll);
  const [shuttingDown, setShuttingDown] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const startButtonRef = useRef<HTMLButtonElement>(null);

  // Safety net for leaving `desktop` any way other than the Shut Down button below (e.g. typing
  // `hardware` in the desktop's own Terminal app, CLAUDE.md §4) — always start the next `startx`
  // with a clean desktop instead of reopening stale windows from the last session.
  useEffect(() => () => useDesktopStore.getState().closeAll(), []);

  // Close the Start menu on an outside click/tap or Escape — never on a click inside it, which
  // would unmount the menu (and the item just clicked) before that item's own onClick fires.
  useEffect(() => {
    if (!startMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (menuRef.current?.contains(target) || startButtonRef.current?.contains(target)) return;
      closeStartMenu();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeStartMenu();
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [startMenuOpen, closeStartMenu]);

  if (mode !== 'desktop') return null;

  const handleShutDown = () => {
    setShuttingDown(true);
    setTimeout(() => {
      closeAll();
      useTerminalStore.getState().reset();
      exit();
      setShuttingDown(false);
    }, 550);
  };

  return (
    <div className={styles.desktop}>
      <div className={styles.iconColumn}>
        {APPS.map((app) => (
          <DesktopIcon
            key={app.id}
            label={app.title}
            icon={app.icon}
            onOpen={() =>
              openWindow({ id: app.id, title: app.title, icon: app.icon, component: app.component, w: app.w, h: app.h })
            }
          />
        ))}
      </div>

      {windows.map((w) => (
        <Window key={w.id} win={w} />
      ))}

      {startMenuOpen && <StartMenu onShutDown={handleShutDown} menuRef={menuRef} />}

      <Taskbar startButtonRef={startButtonRef} />

      <div className={`${styles.crtOff} ${shuttingDown ? styles.crtOffActive : ''}`} />
    </div>
  );
}
