import { useEffect, useRef, type FormEvent } from 'react';
import { useAppStore } from '../state/store';
import { useTerminalStore } from './terminalStore';
import styles from './PlainTextTerminal.module.css';

/**
 * Full DOM terminal fallback — CLAUDE.md §3 "Power on path" "plain text
 * mode": shown instead of the in-CRT 3D rendering when toggled on (mobile
 * readability, accessibility, or just preference). Shares the same command
 * engine (`terminalStore`) as the in-CRT canvas renderer, so behaviour is
 * identical either way.
 */
export default function PlainTextTerminal() {
  const mode = useAppStore((s) => s.mode);
  const exit = useAppStore((s) => s.exit);
  const plainTextMode = useTerminalStore((s) => s.plainTextMode);
  const togglePlainTextMode = useTerminalStore((s) => s.togglePlainTextMode);
  const lines = useTerminalStore((s) => s.lines);
  const input = useTerminalStore((s) => s.input);
  const setInput = useTerminalStore((s) => s.setInput);
  const submit = useTerminalStore((s) => s.submit);
  const inputRef = useRef<HTMLInputElement>(null);

  const open = mode === 'terminal' && plainTextMode;

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit();
  };

  return (
    <div className={`${styles.terminal} ${open ? styles.open : ''}`} aria-hidden={!open}>
      <div className={styles.scanlines} />
      {open && (
        <div className={styles.topBar}>
          <button type="button" onClick={togglePlainTextMode}>
            back to CRT view
          </button>
          <button type="button" onClick={exit}>
            exit
          </button>
        </div>
      )}
      <pre className={styles.lines}>{lines.join('\n')}</pre>
      <form className={styles.prompt} onSubmit={onSubmit}>
        <span>guest@zhangir-os:~$</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Terminal command"
          spellCheck={false}
          disabled={!open}
        />
      </form>
    </div>
  );
}
