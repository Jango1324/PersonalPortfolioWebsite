import { useState, type FormEvent } from 'react';
import { useAppStore } from '../state/store';
import styles from './TerminalStub.module.css';

/**
 * A minimal full-viewport DOM terminal, cross-faded in once `mode` reaches
 * `'terminal'` — CLAUDE.md §3/§5. Real commands/history/themes ship in
 * Phase 4; this phase only needs the cross-fade and a working `exit`.
 */
export default function TerminalStub() {
  const mode = useAppStore((s) => s.mode);
  const exit = useAppStore((s) => s.exit);
  const [input, setInput] = useState('');

  const open = mode === 'terminal';

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const command = input.trim().toLowerCase();
    if (command === 'exit' || command === 'shutdown') exit();
    setInput('');
  };

  return (
    <div className={`${styles.terminal} ${open ? styles.open : ''}`} aria-hidden={!open}>
      <div className={styles.scanlines} />
      <pre className={styles.lines}>
        {'ZHANGIR-OS v1.0\nlogin: guest\n\ntype `exit` to power off.'}
      </pre>
      <form className={styles.prompt} onSubmit={onSubmit}>
        <span>guest@zhangir-os:~$</span>
        <input
          autoFocus={open}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Terminal command"
          spellCheck={false}
        />
      </form>
      <button type="button" className={styles.exitButton} onClick={exit}>
        exit
      </button>
    </div>
  );
}
