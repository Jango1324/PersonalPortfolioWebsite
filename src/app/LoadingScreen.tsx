import { useEffect, useState } from 'react';
import styles from './LoadingScreen.module.css';

const BOOT_LINES = [
  'Reticulating splines…',
  'Calibrating trackpoint…',
  'Desoldering bugs…',
  'Waking up the fan…',
  'Loading ZHANGIR-OS…',
];

const DOT_COUNT = 7;

/**
 * Suspense fallback shown while the 3D scene chunk downloads. Deliberately
 * dependency-free (no three/drei imports) — importing either here would
 * pull them into the eagerly-loaded bundle and defeat the point of
 * React.lazy-ing the Scene module in the first place. The dot row below
 * echoes `DotMatrixWordmark`'s own lit/unlit LED look (Phase 7 polish) without
 * pulling that component in — it doesn't spell anything, just scans, so it
 * doesn't need the wordmark's glyph data.
 */
export default function LoadingScreen() {
  const [lineIndex, setLineIndex] = useState(0);
  const [dotIndex, setDotIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setLineIndex((i) => (i + 1) % BOOT_LINES.length);
    }, 700);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setDotIndex((i) => (i + 1) % DOT_COUNT);
    }, 140);
    return () => clearInterval(id);
  }, []);

  return (
    <div className={styles.screen} role="status" aria-live="polite">
      <div className={styles.dots} aria-hidden="true">
        {Array.from({ length: DOT_COUNT }, (_, i) => (
          <span key={i} className={`${styles.dot} ${i === dotIndex ? styles.dotLit : ''}`} />
        ))}
      </div>
      <span className={styles.line}>{BOOT_LINES[lineIndex]}</span>
    </div>
  );
}
