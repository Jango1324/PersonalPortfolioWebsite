/** Six terminal colour themes — CLAUDE.md §3.5/§5 (a nod to JPod's 6 themes). Default is green,
 * matching the site-wide phosphor-green palette (`src/app/theme.ts`). */
export interface TerminalTheme {
  name: string;
  bg: string;
  text: string;
  accent: string;
  muted: string;
}

export const THEMES: Record<string, TerminalTheme> = {
  green: { name: 'green', bg: '#0c1f16', text: '#d6f5e0', accent: '#39ff88', muted: '#7fa38c' },
  amber: { name: 'amber', bg: '#1a1206', text: '#ffd9a0', accent: '#ffb000', muted: '#b08a4f' },
  ice: { name: 'ice', bg: '#0a1420', text: '#dcf0ff', accent: '#5cc8ff', muted: '#7fa3c2' },
  synthwave: {
    name: 'synthwave',
    bg: '#160a24',
    text: '#f6d6ff',
    accent: '#ff5cf0',
    muted: '#a87fc2',
  },
  matrix: { name: 'matrix', bg: '#000d03', text: '#39ff6a', accent: '#baffc9', muted: '#1f8f3f' },
  paper: { name: 'paper', bg: '#f4efe2', text: '#2a2620', accent: '#8a5a2b', muted: '#8a8373' },
};

export const THEME_NAMES = Object.keys(THEMES);
export const DEFAULT_THEME = 'green';

export function getTheme(name: string): TerminalTheme {
  return THEMES[name] ?? THEMES[DEFAULT_THEME];
}
