import { useState } from 'react';
import { prefersReducedMotion } from '../../scene/reducedMotion';
import styles from './Demos.module.css';

/** Hand-placed trace paths radiating from the centre "CPU" pad outward to four edge pads —
 * cheap SVG stand-in for the real PCB, matching `Motherboard.tsx`'s own silkscreen aesthetic. */
const TRACES = [
  'M110,80 L40,30',
  'M110,80 L180,30',
  'M110,80 L30,130',
  'M110,80 L190,130',
  'M110,80 L110,10',
  'M110,80 L110,150',
];

/**
 * Motherboard micro-demo — UAE National Robotics Team (CLAUDE.md §3 table). Traces light up as
 * if current is flowing from the CPU outward, plus the team photo and the "17th / 191" result —
 * reduced motion shows every trace already lit instead of animating the flow.
 */
export default function MotherboardDemo({ active }: { active: boolean }) {
  const reduced = prefersReducedMotion();
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <div className={styles.demoWrap}>
      <p className={styles.demoLabel}>Live demo — current flow &amp; team result</p>
      <div className={styles.motherboardRow}>
        <svg viewBox="0 0 220 160" className={styles.traceSvg} aria-hidden="true">
          <rect x="4" y="4" width="212" height="152" rx="4" className={styles.traceBoard} />
          {TRACES.map((d, i) => (
            <path
              key={d}
              d={d}
              className={active && !reduced ? styles.traceAnimated : styles.traceStatic}
              style={{ animationDelay: `${i * 0.12}s` }}
            />
          ))}
          <circle cx="110" cy="80" r="14" className={styles.traceCpu} />
          <text x="110" y="84" textAnchor="middle" className={styles.traceCpuLabel}>
            CPU
          </text>
        </svg>

        <div className={styles.teamColumn}>
          <div className={styles.teamPhotoFrame}>
            {!photoFailed ? (
              <img
                src="/projects/uae-robotics/team-01.jpg"
                alt="UAE National Robotics Team at FIRST Global, Singapore"
                className={styles.teamPhoto}
                onError={() => setPhotoFailed(true)}
              />
            ) : (
              <div className={styles.placeholderCard}>
                <span>Media coming soon</span>
              </div>
            )}
          </div>
          <p className={styles.teamStat}>
            17<sup>th</sup> <span className={styles.teamStatOf}>of</span> 191
          </p>
          <p className={styles.teamStatCaption}>FIRST Global Challenge, Singapore</p>
        </div>
      </div>
    </div>
  );
}
