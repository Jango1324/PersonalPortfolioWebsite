import { useEffect, useRef } from 'react';
import { useAppStore } from '../state/store';
import { useTerminalStore } from './terminalStore';
import { lineToString } from './line';
import { playKeyClick } from '../audio/sfx';
import styles from './TerminalInputCapture.module.css';

/**
 * Drives the in-CRT terminal's text input and accessibility mirror —
 * CLAUDE.md §3/§5 "Power on path": a visually hidden, auto-focused
 * `<textarea>` captures typing (clicking the CRT screen mesh also focuses
 * it — see `CRT.tsx`'s `onPointerDown`), and a visually-hidden
 * `aria-live="polite"` region announces terminal output for screen reader
 * users, since the real text lives on a canvas texture inside the 3D scene
 * where it isn't otherwise reachable. Also hosts the "plain text mode"
 * toggle, the DOM fallback's entry point, and triggers the boot sequence
 * the moment `terminal` mode is entered.
 */
export default function TerminalInputCapture() {
  const mode = useAppStore((s) => s.mode);
  const plainTextMode = useTerminalStore((s) => s.plainTextMode);
  const togglePlainTextMode = useTerminalStore((s) => s.togglePlainTextMode);
  const input = useTerminalStore((s) => s.input);
  const setInput = useTerminalStore((s) => s.setInput);
  const submit = useTerminalStore((s) => s.submit);
  const lines = useTerminalStore((s) => s.lines);
  const liveMode = useTerminalStore((s) => s.liveMode);
  const liveFrame = useTerminalStore((s) => s.liveFrame);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const active = mode === 'terminal' && !plainTextMode;

  useEffect(() => {
    if (mode === 'terminal') useTerminalStore.getState().ensureBooted();
  }, [mode]);

  useEffect(() => {
    if (active) textareaRef.current?.focus();
  }, [active]);

  if (mode !== 'terminal') return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (liveMode !== 'none') {
      e.preventDefault();
      useTerminalStore.getState().handleLiveKey(e.key);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      useTerminalStore.getState().historyUp();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      useTerminalStore.getState().historyDown();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      useTerminalStore.getState().autocomplete();
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      useTerminalStore.setState({ lines: [] });
    }
  };

  return (
    <>
      {active && (
        <textarea
          ref={textareaRef}
          id="terminal-hidden-input"
          className={styles.hiddenInput}
          value={input}
          onChange={(e) => {
            playKeyClick();
            setInput(e.target.value);
          }}
          onKeyDown={handleKeyDown}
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
        {(liveMode !== 'none' ? liveFrame : lines.slice(-6)).map(lineToString).join('\n')}
      </div>
    </>
  );
}
