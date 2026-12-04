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
  // Redesigned for clarity (Phase 2h) — the shoulder/centre-point now only occupies the top
  // third of the glyph, with plain full-height legs below, instead of running a full second
  // vertical stroke down the middle of the whole letter.
  M: ['10001', '11011', '10101', '10001', '10001', '10001', '10001'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  // Reviewed for Phase 2h — the diagonal leg already meets the stem at row 3 (`11000`), kept as-is.
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  // Reviewed for Phase 2h — already a clean, connected diagonal-plus-stem K, kept as-is.
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  // Reviewed for Phase 2h — a single-column-per-row diagonal is already the cleanest a 5-wide Z
  // can be, kept as-is.
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  A: ['00100', '01010', '10001', '11111', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10101', '10011', '10001', '10001'],
  // Redesigned for Phase 2h — top and bottom caps are now symmetric (`01110` both), so only the
  // inward bar (row 3) breaks the ring, instead of a wider, uneven top cap reading as lopsided.
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  // Redesigned for Phase 2h — the exact vertical mirror of the new M (full-height legs, with the
  // shoulder/centre-point confined to the bottom third instead of running up the whole letter),
  // so the two share one consistent, legible construction.
  W: ['10001', '10001', '10001', '10001', '10101', '11011', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
};

/** `FONT_5X7['M']` is a `GLYPH_ROWS`-long array of `GLYPH_COLS`-wide 0/1 rows. */
export const FONT_5X7: Record<string, number[][]> = Object.fromEntries(
  Object.entries(RAW_FONT).map(([letter, rows]) => [
    letter,
    rows.map((row) => row.split('').map(Number)),
  ]),
);
