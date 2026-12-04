/** Mirrors theme.css §3.5 "Phosphor green" tokens, for use in three.js materials. */
export const theme = {
  bg: '#0B0F0C',
  /** The 3D scene's own background — the full void, pure black. CLAUDE.md §3 "The full void". */
  voidBg: '#000000',
  surface: '#141A16',
  text: '#D6F5E0',
  muted: '#7FA38C',
  /** Warm off-white — mirrors theme.css's `--headline` token (Phase 2g terminal-style callouts'
   * leader lines; the landing typography itself stays DOM-only, no 3D use there). */
  headline: '#EDE6D6',
  accent: '#39FF88',
  warn: '#FFB000',
  danger: '#FF5C5C',
  pcPlastic: '#D9CFB8',
  pcPlasticDark: '#C7BB9E',
  pcbGreen: '#1F6F4A',
  /** Mid-grey galvanized steel for the case's interior-facing surfaces (Tower.tsx) — CLAUDE.md §3
   * "Open it up path" (Phase 2h): distinct from the cream exterior plastic so the cavity doesn't
   * blow out to white under the interior fill light. */
  interiorSteel: '#8A8E91',
} as const;

export type ThemeToken = keyof typeof theme;
