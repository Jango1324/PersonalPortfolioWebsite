/** Mirrors theme.css §3.5 "Phosphor green" tokens, for use in three.js materials. */
export const theme = {
  bg: '#0B0F0C',
  /** The 3D scene's own background — pure black "studio noir" void, deliberately darker than the page `bg`. CLAUDE.md §3. */
  voidBg: '#030303',
  surface: '#141A16',
  text: '#D6F5E0',
  muted: '#7FA38C',
  accent: '#39FF88',
  warn: '#FFB000',
  danger: '#FF5C5C',
  pcPlastic: '#D9CFB8',
  pcPlasticDark: '#C7BB9E',
  pcbGreen: '#1F6F4A',
} as const;

export type ThemeToken = keyof typeof theme;
