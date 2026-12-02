import { useProgress } from '@react-three/drei';
import styles from './BiosOverlay.module.css';

/**
 * Real asset-loading progress (textures, GLBs — none exist yet in phase 2,
 * so this resolves instantly). Lives inside the lazy Scene chunk, separate
 * from LoadingScreen (which covers the chunk download itself and must stay
 * dependency-free) — see that file's comment for why they're split.
 */
export default function BiosOverlay() {
  const { active, progress } = useProgress();

  if (!active) return null;

  return (
    <div className={styles.overlay} role="status" aria-live="polite">
      <span>Loading assets… {Math.round(progress)}%</span>
      <div className={styles.bar}>
        <div className={styles.fill} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
