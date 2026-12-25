import { useRef, useCallback } from 'react';
import { useDesktopStore, type DesktopWindow } from './desktopStore';
import styles from './Window.module.css';

/** A draggable, 98.css-chromed window — CLAUDE.md §5 Phase 4 "ZhangirOS 98". Dragging is a plain
 * pointerdown-on-title-bar -> window-level pointermove/pointerup pair (no DnD dependency needed
 * for single-window dragging — see `desktopStore.ts`). */
export default function Window({ win }: { win: DesktopWindow }) {
  const closeWindow = useDesktopStore((s) => s.closeWindow);
  const focusWindow = useDesktopStore((s) => s.focusWindow);
  const moveWindow = useDesktopStore((s) => s.moveWindow);
  const minimizeWindow = useDesktopStore((s) => s.minimizeWindow);
  const dragRef = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(null);

  const onTitlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      focusWindow(win.id);
      dragRef.current = { startX: e.clientX, startY: e.clientY, originX: win.x, originY: win.y };
      const onMove = (ev: PointerEvent) => {
        if (!dragRef.current) return;
        const dx = ev.clientX - dragRef.current.startX;
        const dy = ev.clientY - dragRef.current.startY;
        moveWindow(
          win.id,
          Math.max(0, dragRef.current.originX + dx),
          Math.max(0, dragRef.current.originY + dy),
        );
      };
      const onUp = () => {
        dragRef.current = null;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [win.id, win.x, win.y, focusWindow, moveWindow],
  );

  if (win.minimized) return null;

  const Body = win.component;

  return (
    <div
      className={`window ${styles.window}`}
      style={{ left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.zIndex }}
      onPointerDown={() => focusWindow(win.id)}
    >
      <div className="title-bar" onPointerDown={onTitlePointerDown}>
        <div className="title-bar-text">
          <span className={styles.titleIcon} aria-hidden="true">
            {win.icon}
          </span>
          {win.title}
        </div>
        <div className="title-bar-controls">
          <button aria-label="Minimize" onClick={() => minimizeWindow(win.id)} />
          <button aria-label="Close" onClick={() => closeWindow(win.id)} />
        </div>
      </div>
      <div className={`window-body ${styles.body}`}>
        <Body />
      </div>
    </div>
  );
}
