import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../../scene/reducedMotion';
import styles from './Demos.module.css';

type Signal = 'RED' | 'WALK';
const CYCLE_MS = 4000;

/**
 * Graphics card micro-demo — Vision-Assisted Pedestrian Detection (CLAUDE.md §3 table). A small
 * video panel (falls back to a tasteful placeholder if `demo.mp4` 404s) with an animated
 * "PERSON 0.92" bounding box, plus a traffic-signal widget cycling RED → WALK, matching the real
 * project's "simulated traffic logic (vehicle RED / pedestrian WALK)". Reduced motion: box and
 * signal both freeze on one static frame instead of animating.
 */
export default function GraphicsDemo({ active }: { active: boolean }) {
  const reduced = prefersReducedMotion();
  const [signal, setSignal] = useState<Signal>('RED');
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    if (!active || reduced) return undefined;
    const id = setInterval(() => {
      setSignal((prev) => (prev === 'RED' ? 'WALK' : 'RED'));
    }, CYCLE_MS);
    return () => clearInterval(id);
  }, [active, reduced]);

  return (
    <div className={styles.demoWrap}>
      <p className={styles.demoLabel}>Live demo — detection + traffic logic</p>
      <div className={styles.cameraRow}>
        <div className={styles.cameraFeed}>
          {!videoFailed ? (
            <video
              className={styles.cameraVideo}
              src="/projects/pedestrian-detection/demo.mp4"
              muted
              loop
              playsInline
              autoPlay={active && !reduced}
              onError={() => setVideoFailed(true)}
            />
          ) : (
            <div className={styles.placeholderCard}>
              <span>Media coming soon</span>
            </div>
          )}
          <div className={`${styles.bbox} ${active && !reduced ? styles.bboxAnimated : ''}`} aria-hidden="true">
            <span className={styles.bboxLabel}>PERSON 0.92</span>
          </div>
        </div>
        <div className={styles.signalWidget} role="status" aria-label={`Traffic signal: ${signal}`}>
          <div className={`${styles.signalLamp} ${signal === 'RED' ? styles.signalLampRed : ''}`} />
          <div className={`${styles.signalLamp} ${signal === 'WALK' ? styles.signalLampWalk : ''}`}>
            {signal === 'WALK' && <span aria-hidden="true">🚶</span>}
          </div>
          <p className={styles.signalText}>{signal}</p>
        </div>
      </div>
    </div>
  );
}
