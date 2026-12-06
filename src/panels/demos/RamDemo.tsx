import { useEffect, useState } from 'react';
import { skillGroups } from '../../data/skills';
import { prefersReducedMotion } from '../../scene/reducedMotion';
import styles from './Demos.module.css';

const STEP_MS = 1600;

/**
 * RAM micro-demo — Skills (CLAUDE.md §3 table). Each "chip" lights up and labels the skill group
 * it stands for, cycling through `skillGroups` — reduced motion shows every chip lit with its
 * label listed below instead of cycling.
 */
export default function RamDemo({ active }: { active: boolean }) {
  const reduced = prefersReducedMotion();
  const [litIndex, setLitIndex] = useState(0);

  useEffect(() => {
    if (!active || reduced) return undefined;
    const id = setInterval(() => {
      setLitIndex((prev) => (prev + 1) % skillGroups.length);
    }, STEP_MS);
    return () => clearInterval(id);
  }, [active, reduced]);

  return (
    <div className={styles.demoWrap}>
      <p className={styles.demoLabel}>Live demo — skill groups by chip</p>
      <div className={styles.ramRow}>
        {skillGroups.map((group, i) => {
          const lit = reduced || i === litIndex;
          return (
            <div key={group.label} className={`${styles.ramChip} ${lit ? styles.ramChipLit : ''}`}>
              <div className={styles.ramChipPins} aria-hidden="true" />
              {lit && <span className={styles.ramChipLabel}>{group.label}</span>}
            </div>
          );
        })}
      </div>
      {reduced && (
        <ul className={styles.ramStaticList}>
          {skillGroups.map((group) => (
            <li key={group.label}>
              <strong>{group.label}:</strong> {group.items.join(', ')}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
