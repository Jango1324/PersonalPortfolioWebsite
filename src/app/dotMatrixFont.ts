/**
 * Original 5×7 dot-matrix glyph bitmaps — CLAUDE.md §3.5 "Typography" (Phase
 * 2g): "an original 5×7 glyph map... do NOT use Nothing's NDot font or any
 * other third-party dot font". Hand-authored here, not sourced from any
 * existing bitmap font. Only the letters the two wordmarks ("MEIRBEK
 * ZHANGIR", "PERSONAL WEBSITE") actually need are defined — no space glyph,
 * since `DotMatrixWordmark` spaces words apart in the layout rather than
 * rendering an empty-cell glyph for them.
 *
 * Each glyph is 7 rows of a 5-bit string, top to bottom, MSB-first
 * (left to right); `'1'` = lit cell, `'0'` = unlit.
 */
export const GLYPH_COLS = 5;
export const GLYPH_ROWS = 7;

const RAW_FONT: Record<string, string[]> = {
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  A: ['00100', '01010', '10001', '11111', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10101', '10011', '10001', '10001'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
};

/** `FONT_5X7['M']` is a `GLYPH_ROWS`-long array of `GLYPH_COLS`-wide 0/1 rows. */
export const FONT_5X7: Record<string, number[][]> = Object.fromEntries(
  Object.entries(RAW_FONT).map(([letter, rows]) => [letter, rows.map((row) => row.split('').map(Number))]),
);
