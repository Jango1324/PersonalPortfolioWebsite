import { beforeEach, describe, expect, it } from 'vitest';
import { useTerminalStore } from './terminalStore';
import { lineToString } from './line';
import { COMMAND_NAMES } from './commands';

/** Command parser + autocomplete — CLAUDE.md §5 Phase 4's own ask, never actually written until
 * Phase 7. Boots the store directly to `bootDone: true` rather than running the real timed boot
 * sequence (`ensureBooted`), since that's a presentation detail unrelated to parsing. */
function reset() {
  useTerminalStore.setState({
    lines: [],
    input: '',
    cwd: '/',
    history: [],
    historyIndex: null,
    bootStarted: true,
    bootDone: true,
    liveMode: 'none',
    liveFrame: [],
    snakeState: null,
  });
}

function submit(command: string) {
  useTerminalStore.setState({ input: command });
  useTerminalStore.getState().submit();
}

function outputText() {
  return useTerminalStore
    .getState()
    .lines.map(lineToString)
    .join('\n');
}

describe('terminal command parser', () => {
  beforeEach(reset);

  it('runs a known command and clears the input', () => {
    submit('whoami');
    expect(useTerminalStore.getState().input).toBe('');
    expect(outputText().length).toBeGreaterThan(0);
  });

  it('is case-insensitive on the command name', () => {
    // Compare everything after the echoed prompt line, which legitimately differs (it echoes
    // the raw, as-typed text) — what matters is that both resolve to the same command handler.
    submit('WHOAMI');
    const upper = useTerminalStore.getState().lines.slice(1).map(lineToString);
    reset();
    submit('whoami');
    const lower = useTerminalStore.getState().lines.slice(1).map(lineToString);
    expect(lower).toEqual(upper);
  });

  it('reports an unknown command rather than throwing', () => {
    submit('frobnicate');
    expect(outputText()).toMatch(/command not found: frobnicate/);
  });

  it('prints a bare prompt line for empty input instead of erroring', () => {
    submit('   ');
    expect(useTerminalStore.getState().lines).toHaveLength(1);
  });

  it('ignores input entirely while not yet booted', () => {
    useTerminalStore.setState({ bootDone: false });
    submit('whoami');
    expect(useTerminalStore.getState().lines).toHaveLength(0);
  });

  it('records each submitted command in history', () => {
    submit('whoami');
    submit('skills');
    expect(useTerminalStore.getState().history).toEqual(['whoami', 'skills']);
  });

  it('splits args on whitespace and passes them to the handler', () => {
    submit('man whoami');
    expect(outputText().toLowerCase()).toContain('whoami');
  });
});

describe('terminal autocomplete', () => {
  beforeEach(reset);

  it('completes a unique command-name prefix, with a trailing space', () => {
    useTerminalStore.setState({ input: 'neo' });
    useTerminalStore.getState().autocomplete();
    expect(useTerminalStore.getState().input).toBe('neofetch ');
  });

  it('leaves the input alone and prints every match for an ambiguous prefix', () => {
    const matches = COMMAND_NAMES.filter((n) => n.startsWith('c'));
    expect(matches.length).toBeGreaterThan(1); // sanity: this prefix really is ambiguous
    useTerminalStore.setState({ input: 'c' });
    useTerminalStore.getState().autocomplete();
    expect(useTerminalStore.getState().input).toBe('c');
    expect(outputText()).toContain(matches[0]);
  });

  it('does nothing on an empty input', () => {
    useTerminalStore.setState({ input: '' });
    useTerminalStore.getState().autocomplete();
    expect(useTerminalStore.getState().lines).toHaveLength(0);
  });

  it('completes a unique path argument for cd', () => {
    useTerminalStore.setState({ input: 'cd p', cwd: '/' });
    useTerminalStore.getState().autocomplete();
    expect(useTerminalStore.getState().input).toBe('cd projects');
  });

  it('does not path-complete for a command that takes no path', () => {
    useTerminalStore.setState({ input: 'whoami p' });
    useTerminalStore.getState().autocomplete();
    expect(useTerminalStore.getState().input).toBe('whoami p');
  });
});
