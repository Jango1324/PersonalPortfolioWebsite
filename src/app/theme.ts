/** Mirrors theme.css §3.5 "Phosphor green" tokens, for use in three.js materials. */
export const theme = {
  bg: '#0B0F0C',
  surface: '#141A16',
  text: '#D6F5E0',
  muted: '#7FA38C',
  accent: '#39FF88',
  warn: '#FFB000',
  danger: '#FF5C5C',
  laptopPlastic: '#D9CFB8',
  laptopPlasticDark: '#C7BB9E',
} as const;

export type ThemeToken = keyof typeof theme;
