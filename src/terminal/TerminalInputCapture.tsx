import { useEffect, useRef } from 'react';
import { useAppStore } from '../state/store';
import { useTerminalStore } from './terminalStore';
import styles from './TerminalInputCapture.module.css';

/**
 * Drives the in-CRT terminal's text input and accessibility mirror —
 * CLAUDE.md §3/§5 "Power on path": a visually hidden, auto-focused
 * `<textarea>` captures typing (clicking the CRT screen mesh also focuses
 * it — see `CRT.tsx`'s `onPointerDown`), and a visually-hidden
 * `aria-live="polite"` region announces terminal output for screen reader
 * users, since the real text lives on a canvas texture inside the 3D scene
 * where it isn't otherwise reachable. Also hosts the "plain text mode"
 * toggle, the DOM fallback's entry point.
 */
export default function TerminalInputCapture() {
  const mode = useAppStore((s) => s.mode);
  const plainTextMode = useTerminalStore((s) => s.plainTextMode);
  const togglePlainTextMode = useTerminalStore((s) => s.togglePlainTextMode);
  const input = useTerminalStore((s) => s.input);
  const setInput = useTerminalStore((s) => s.setInput);
  const submit = useTerminalStore((s) => s.submit);
  const lines = useTerminalStore((s) => s.lines);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const active = mode === 'terminal' && !plainTextMode;

  useEffect(() => {
    if (active) textareaRef.current?.focus();
  }, [active]);

  if (mode !== 'terminal') return null;

  return (
    <>
      {active && (
        <textarea
          ref={textareaRef}
          id="terminal-hidden-input"
          className={styles.hiddenInput}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submit();
            }
          }}
          aria-label="Terminal command input"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
        />
      )}

      {!plainTextMode && (
        <button type="button" className={styles.plainTextToggle} onClick={togglePlainTextMode}>
          Plain text mode
        </button>
      )}

      {/* Screen-reader-only mirror of the terminal output — the real text lives on a canvas
          texture inside the 3D scene, unreachable by assistive tech on its own. */}
      <div className={styles.srOnly} role="log" aria-live="polite">
        {lines.slice(-6).join('\n')}
      </div>
    </>
  );
}
