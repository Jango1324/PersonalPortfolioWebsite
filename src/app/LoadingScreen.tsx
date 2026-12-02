import { useEffect, useState } from 'react';
import styles from './LoadingScreen.module.css';

const BOOT_LINES = [
  'Reticulating splines…',
  'Calibrating trackpoint…',
  'Desoldering bugs…',
  'Waking up the fan…',
  'Loading ZHANGIR-OS…',
];

/**
 * Suspense fallback shown while the 3D scene chunk downloads. Deliberately
 * dependency-free (no three/drei imports) — importing either here would
 * pull them into the eagerly-loaded bundle and defeat the point of
 * React.lazy-ing the Scene module in the first place.
 */
export default function LoadingScreen() {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setLineIndex((i) => (i + 1) % BOOT_LINES.length);
    }, 700);
    return () => clearInterval(id);
  }, []);

  return (
    <div className={styles.screen} role="status" aria-live="polite">
      <span className={styles.line}>{BOOT_LINES[lineIndex]}</span>
    </div>
  );
}
