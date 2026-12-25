import TerminalView from '../../terminal/TerminalView';

/** The desktop's Terminal app — CLAUDE.md §5 Phase 4: the *same* ongoing `terminalStore` session
 * as the CRT/plain-text terminal (typing `startx` doesn't end the shell, it just hands off to the
 * desktop), rendered via the shared `TerminalView`. */
export default function TerminalApp() {
  return <TerminalView autoFocus />;
}
