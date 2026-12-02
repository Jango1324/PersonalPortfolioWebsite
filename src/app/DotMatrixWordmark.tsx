import { useEffect, useMemo, useRef, useState } from 'react';
import styles from './DotMatrixWordmark.module.css';
import { FONT_5X7, GLYPH_COLS, GLYPH_ROWS } from './dotMatrixFont';

/** Columns of empty space between letters within a word, and between words. */
const LETTER_GAP = 1;
const WORD_GAP = 3;
/** Total duration of the left-to-right (or reverse) power-on/off sweep. */
const SCAN_DURATION_MS = 1200;
/** Dot gap ~20% of dot size — CLAUDE.md §3.5 "Typography": diameter 1-g = 0.2*diameter → d ≈ 0.833. */
const DOT_RADIUS = 0.417;
/** Small delay before the very first scan starts, so the unlit 6%-opacity grid paints first. */
const INITIAL_SCAN_DELAY_MS = 400;

interface DotMatrixWordmarkProps {
  words: string[];
  /** Drives *later* transitions only (leaving/returning to idle) — see the mount-effect below
   * for why the very first scan-in can't be driven by this prop alone. */
  active: boolean;
}

interface Dot {
  cx: number;
  cy: number;
  lit: boolean;
}

function buildLayout(words: string[]): { dots: Dot[]; totalCols: number } {
  let cursor = 0;
  const dots: Dot[] = [];
  words.forEach((word, wordIndex) => {
    const letters = word.toUpperCase().split('');
    letters.forEach((letter, letterIndex) => {
      const glyph = FONT_5X7[letter];
      if (glyph) {
        for (let row = 0; row < GLYPH_ROWS; row++) {
          for (let col = 0; col < GLYPH_COLS; col++) {
            dots.push({ cx: cursor + col + 0.5, cy: row + 0.5, lit: glyph[row][col] === 1 });
          }
        }
      }
      cursor += GLYPH_COLS;
      if (letterIndex < letters.length - 1) cursor += LETTER_GAP;
    });
    if (wordIndex < words.length - 1) cursor += WORD_GAP;
  });
  return { dots, totalCols: cursor };
}

function prefersReduced(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Original 5×7 dot-matrix wordmark, rendered as SVG circles — CLAUDE.md §3.5
 * "Typography" (Phase 2g). Purely presentational: no semantic text lives
 * here at all (the real heading text is a visually-hidden `<h1>`/`<p>` once
 * each in `Landing.tsx`), so swapping between a desktop (combined) and
 * mobile (stacked) instance via CSS never duplicates a screen-reader
 * announcement.
 *
 * The very first scan-in plays on this component's own mount, independent
 * of `active`: `mode` defaults to `'idle'` in the zustand store from the
 * very first render (`state/store.ts`), so driving the scan purely off an
 * `active={isIdle}` prop would never see a false→true transition to
 * animate — it's already `true` before the PC has even started its
 * float-down. `everScannedRef` stops the `active`-driven effect below from
 * re-firing on top of that same initial mount.
 */
export default function DotMatrixWordmark({ words, active }: DotMatrixWordmarkProps) {
  const { dots, totalCols } = useMemo(() => buildLayout(words), [words]);
  // Lazy initializer, not a synchronous setState in the effect below — reduced-motion users
  // start already fully lit, matching "appears already settled" (CLAUDE.md §3 "Entrance").
  const [scanned, setScanned] = useState(prefersReduced);
  const everScannedRef = useRef(scanned);

  useEffect(() => {
    if (scanned) return;
    const t = setTimeout(() => {
      setScanned(true);
      everScannedRef.current = true;
    }, INITIAL_SCAN_DELAY_MS);
    return () => clearTimeout(t);
    // Intentionally mount-only: this is the one-time entrance scan, not a response to `active`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!everScannedRef.current) return;
    setScanned(active);
  }, [active]);

  return (
    <svg
      className={styles.svg}
      viewBox={`0 0 ${totalCols} ${GLYPH_ROWS}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      {dots.map((dot, i) => {
        if (!dot.lit) {
          return <circle key={i} cx={dot.cx} cy={dot.cy} r={DOT_RADIUS} className={styles.unlit} />;
        }
        const forward = (dot.cx / totalCols) * SCAN_DURATION_MS;
        const reverse = ((totalCols - dot.cx) / totalCols) * SCAN_DURATION_MS;
        const jitter = (Math.floor(dot.cy) * 13 + Math.floor(dot.cx) * 7) % 5;
        const delay = (scanned ? forward : reverse) + jitter;
        return (
          <circle
            key={i}
            cx={dot.cx}
            cy={dot.cy}
            r={DOT_RADIUS}
            className={styles.lit}
            style={{ opacity: scanned ? 1 : 0.06, transitionDelay: `${delay}ms` }}
          />
        );
      })}
    </svg>
  );
}
