import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../../scene/reducedMotion';
import styles from './Demos.module.css';

const RAILS = ['+5V', '+12V', '+3.3V'];
const STEP_MS = 320;

/**
 * PSU micro-demo — About / Education, "what powers me" (CLAUDE.md §3 table). A short diagnostic
 * readout ("+5V OK  +12V OK  +3.3V OK") that ticks in rail-by-rail before the About panel's own
 * content below — reduced motion shows every rail already OK instead of ticking in.
 */
export default function PsuDemo({ active }: { active: boolean }) {
  const reduced = prefersReducedMotion();
  const [visibleCount, setVisibleCount] = useState(reduced ? RAILS.length : 0);

  // Restart the rail-by-rail readout each time this demo becomes active — derived during render
  // rather than a synchronous reset at the top of an effect (see CoolerDemo/ProjectPanel for the
  // same pattern).
  const [wasActive, setWasActive] = useState(active);
  if (active !== wasActive) {
    setWasActive(active);
    if (active && !reduced) setVisibleCount(0);
  }

  // Ticks the readout forward one rail at a time; the setState lives inside the timeout's own
  // callback rather than synchronously at the top of the effect.
  useEffect(() => {
    if (!active || reduced || visibleCount >= RAILS.length) return undefined;
    const id = setTimeout(() => setVisibleCount((count) => count + 1), STEP_MS);
    return () => clearTimeout(id);
  }, [active, reduced, visibleCount]);

  return (
    <div className={styles.demoWrap}>
      <p className={styles.demoLabel}>Live demo — power-on self test</p>
      <div className={styles.psuReadout}>
        {RAILS.map((rail, i) => (
          <div key={rail} className={`${styles.psuRail} ${i < visibleCount ? styles.psuRailOn : ''}`}>
            <span className={styles.psuRailName}>{rail}</span>
            <span className={styles.psuRailStatus}>{i < visibleCount ? 'OK' : '…'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
