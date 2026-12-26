import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../../scene/reducedMotion';
import styles from './Demos.module.css';

type Signal = 'RED' | 'WALK';
const CYCLE_MS = 4000;

/**
 * Graphics card micro-demo — Vision-Assisted Pedestrian Detection (CLAUDE.md §3 table). A still
 * "camera feed" (the project's own saved YouTube thumbnail — a real frame with a person in it,
 * not a generic photo) with an animated "PERSON 0.92" bounding box drawn over it, plus a
 * traffic-signal widget cycling RED → WALK, matching the real project's "simulated traffic logic
 * (vehicle RED / pedestrian WALK)". A still image rather than a looping video file: there's no
 * raw clip to loop silently behind the overlay, only the YouTube-hosted demo already linked from
 * the project panel's own media carousel. Reduced motion: box and signal both freeze on one
 * static frame instead of animating.
 */
export default function GraphicsDemo({ active }: { active: boolean }) {
  const reduced = prefersReducedMotion();
  const [signal, setSignal] = useState<Signal>('RED');
  const [imageFailed, setImageFailed] = useState(false);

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
          {!imageFailed ? (
            <img
              className={styles.cameraMedia}
              src="/projects/pedestrian-detection/demo-thumb.webp"
              alt="Pedestrian detection camera feed"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className={styles.placeholderCard}>
              <span>Media coming soon</span>
            </div>
          )}
          <div
            className={`${styles.bbox} ${active && !reduced ? styles.bboxAnimated : ''}`}
            aria-hidden="true"
          >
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
