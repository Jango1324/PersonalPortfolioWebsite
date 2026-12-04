import { useEffect } from 'react';
import { useAppStore } from '../state/store';
import styles from './ChoicePanels.module.css';

type Side = 'power' | 'open';

/**
 * Edge-fade choice panels — CLAUDE.md §3 "Edge-fade choice panels" (Phase
 * 2h, replaces the old centred action-row buttons entirely): two tall
 * panels fading in from the far left/right screen edges, spanning the
 * middle band the PC sits in. Hovering/focusing a side brightens its own
 * gradient, dims the other, and turns the PC ~6° toward it
 * (`hoveredChoiceSide` in the store, read by `IntroCamera.ts`'s
 * `usePcIdle`). Keyboard: ←/→ or A/D selects a side without activating it,
 * Enter confirms; Tab reaches each panel as a real `<button>`, where Enter/
 * Space activates it directly. Touch: a tap is a direct activation, same as
 * a click.
 */
export default function ChoicePanels() {
  const mode = useAppStore((s) => s.mode);
  const powerOn = useAppStore((s) => s.powerOn);
  const openUp = useAppStore((s) => s.openUp);
  const hoveredChoiceSide = useAppStore((s) => s.hoveredChoiceSide);
  const setHoveredChoiceSide = useAppStore((s) => s.setHoveredChoiceSide);

  const isIdle = mode === 'idle';

  // Arrow/A-D selects a side (highlights it, turns the PC toward it) without activating it;
  // Enter confirms whichever side is currently selected. Only live while idle, so it never
  // steals Tab/Enter from the terminal or the open-case part cycling (CLAUDE.md §4).
  useEffect(() => {
    if (!isIdle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        setHoveredChoiceSide('power');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        setHoveredChoiceSide('open');
      } else if (e.key === 'Enter') {
        if (hoveredChoiceSide === 'power') powerOn();
        else if (hoveredChoiceSide === 'open') openUp();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isIdle, hoveredChoiceSide, powerOn, openUp, setHoveredChoiceSide]);

  // Leaving idle (a panel was just confirmed) clears the highlight so it doesn't linger into the
  // facing/power/open beats, where the panels themselves have already faded out.
  useEffect(() => {
    if (!isIdle) setHoveredChoiceSide(null);
  }, [isIdle, setHoveredChoiceSide]);

  const enter = (side: Side) => () => setHoveredChoiceSide(side);
  const leave = (side: Side) => () => {
    if (hoveredChoiceSide === side) setHoveredChoiceSide(null);
  };

  return (
    <div className={styles.stage}>
      <button
        type="button"
        className={`${styles.panel} ${styles.panelLeft} ${
          hoveredChoiceSide === 'power'
            ? styles.active
            : hoveredChoiceSide === 'open'
              ? styles.dimmed
              : ''
        }`}
        onClick={powerOn}
        onMouseEnter={enter('power')}
        onMouseLeave={leave('power')}
        onFocus={enter('power')}
        onBlur={leave('power')}
        disabled={!isIdle}
      >
        <span className={styles.icon} aria-hidden="true">
          ⏻
        </span>
        <span className={styles.label}>Power on</span>
        <span className={styles.hint}>&rarr; terminal</span>
      </button>

      <button
        type="button"
        className={`${styles.panel} ${styles.panelRight} ${
          hoveredChoiceSide === 'open'
            ? styles.active
            : hoveredChoiceSide === 'power'
              ? styles.dimmed
              : ''
        }`}
        onClick={openUp}
        onMouseEnter={enter('open')}
        onMouseLeave={leave('open')}
        onFocus={enter('open')}
        onBlur={leave('open')}
        disabled={!isIdle}
      >
        <span className={styles.icon} aria-hidden="true">
          ⚙
        </span>
        <span className={styles.label}>Open it up</span>
        <span className={styles.hint}>&rarr; hardware</span>
      </button>
    </div>
  );
}
