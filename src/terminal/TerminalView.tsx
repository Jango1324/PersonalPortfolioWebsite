import { useEffect, useRef, type KeyboardEvent } from 'react';
import { useTerminalStore } from './terminalStore';
import { getTheme } from './themes';
import { playKeyClick } from '../audio/sfx';
import styles from './TerminalView.module.css';

/**
 * The DOM-rendered terminal UI — shared by the plain-text CRT fallback (`PlainTextTerminal.tsx`)
 * and the desktop's Terminal app (`src/desktop/apps/TerminalApp.tsx`), both backed by the same
 * `terminalStore` session so typing `startx` and later reopening Terminal on the desktop
 * continues the same shell rather than rebooting. CLAUDE.md §5.
 */
export default function TerminalView({ autoFocus = true }: { autoFocus?: boolean }) {
  const lines = useTerminalStore((s) => s.lines);
  const input = useTerminalStore((s) => s.input);
  const setInput = useTerminalStore((s) => s.setInput);
  const submit = useTerminalStore((s) => s.submit);
  const cwd = useTerminalStore((s) => s.cwd);
  const themeName = useTerminalStore((s) => s.themeName);
  const liveMode = useTerminalStore((s) => s.liveMode);
  const liveFrame = useTerminalStore((s) => s.liveFrame);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const theme = getTheme(themeName);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines, liveFrame]);

  const promptPath = cwd === '/' ? '~' : cwd;
  const displayLines = liveMode !== 'none' ? liveFrame : lines;

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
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
    <div
      className={styles.terminal}
      style={{ background: theme.bg, color: theme.text }}
      onClick={() => inputRef.current?.focus()}
    >
      <div className={styles.scroll} ref={scrollRef}>
        {displayLines.map((line, i) => (
          <div key={i} className={styles.line}>
            {line.length === 0
              ? ' '
              : line.map((span, j) => (
                  <span key={j} style={span.color ? { color: span.color } : undefined}>
                    {span.text}
                  </span>
                ))}
          </div>
        ))}
        {liveMode === 'none' && (
          <div className={styles.line}>
            <span style={{ color: theme.accent }}>{`guest@zos:${promptPath}$ `}</span>
            <span>{input}</span>
            <span className={styles.cursor}>_</span>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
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
    </div>
  );
}
