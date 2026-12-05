/**
 * Rich-text model shared by both terminal renderers (CLAUDE.md §5): the in-CRT canvas texture
 * (`useCrtTerminalTexture.ts`) and the plain-text DOM fallback (`PlainTextTerminal.tsx`/
 * `TerminalView.tsx`). A `Line` is drawn left-to-right span by span so a single line can mix the
 * active theme's default colour with one-off accents (the neofetch logo, the colour-block row,
 * `ls` highlighting directories, etc.) without either renderer needing its own markup parser.
 */
export interface Span {
  text: string;
  /** Omitted = the active theme's `text` colour. */
  color?: string;
}

export type Line = Span[];

/** Convenience for a line that's a single colour (or the theme default). */
export function plain(text: string, color?: string): Line {
  return [{ text, color }];
}

export function lineToString(line: Line): string {
  return line.map((span) => span.text).join('');
}
