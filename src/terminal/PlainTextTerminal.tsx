import { useAppStore } from '../state/store';
import { useTerminalStore } from './terminalStore';
import TerminalView from './TerminalView';
import styles from './PlainTextTerminal.module.css';

/**
 * Full DOM terminal fallback — CLAUDE.md §3 "Power on path" "plain text
 * mode": shown instead of the in-CRT 3D rendering when toggled on (mobile
 * readability, accessibility, or just preference). Shares the same command
 * engine (`terminalStore`, rendered by `TerminalView`) as the in-CRT canvas
 * renderer, so behaviour is identical either way. `hasCrtFallback` (default
 * true) hides "back to CRT view" for `src/fallback/Lite.tsx`, which forces
 * `plainTextMode` permanently on since there's no 3D CRT to toggle back to.
 */
export default function PlainTextTerminal({ hasCrtFallback = true }: { hasCrtFallback?: boolean }) {
  const mode = useAppStore((s) => s.mode);
  const exit = useAppStore((s) => s.exit);
  const plainTextMode = useTerminalStore((s) => s.plainTextMode);
  const togglePlainTextMode = useTerminalStore((s) => s.togglePlainTextMode);

  const open = mode === 'terminal' && plainTextMode;

  return (
    <div className={`${styles.terminal} ${open ? styles.open : ''}`} aria-hidden={!open}>
      <div className={styles.scanlines} />
      {open && (
        <div className={styles.topBar}>
          {hasCrtFallback && (
            <button type="button" onClick={togglePlainTextMode}>
              back to CRT view
            </button>
          )}
          <button type="button" onClick={exit}>
            exit
          </button>
        </div>
      )}
      {open && <TerminalView autoFocus />}
    </div>
  );
}
