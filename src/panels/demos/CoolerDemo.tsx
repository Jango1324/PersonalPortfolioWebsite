import { lazy, Suspense, useEffect, useState } from 'react';
import { useAppStore } from '../../state/store';
import { prefersReducedMotion } from '../../scene/reducedMotion';
import { theme } from '../../app/theme';
import { playFanWhoosh } from './chiptune';
import styles from './Demos.module.css';

const SPINUP_MS = 1200;

// `three`/`@react-three/fiber`/`@react-three/drei` are a large chunk already lazy-loaded for the
// main `Scene` — `EngineViewer.tsx` is split out so this demo only pulls them in once the engine
// phase actually mounts, instead of bloating the main bundle (CLAUDE.md §10's JS budget).
const EngineViewer = lazy(() => import('./EngineViewer'));

/**
 * CPU cooler micro-demo — Bell 407 Helicopter Engine CAD (CLAUDE.md §3 table). The fan spins up
 * with a WebAudio whoosh, then crossfades into a slowly-rotating wireframe of the engine —
 * `engine.glb` if it's been dropped into `public/projects/bell-407-cad/`, otherwise a procedural
 * placeholder turbine (`EngineViewer.tsx`) built from primitives in the same wireframe style.
 */
export default function CoolerDemo({ active }: { active: boolean }) {
  const soundOn = useAppStore((s) => s.soundOn);
  const reduced = prefersReducedMotion();
  const [phase, setPhase] = useState<'idle' | 'spinup' | 'engine'>('idle');

  // Restart the spin-up (or jump straight to the engine under reduced motion) the moment this
  // demo becomes active — derived during render, React's "storing information from previous
  // renders" pattern, rather than a synchronous setState at the top of an effect.
  const [wasActive, setWasActive] = useState(active);
  if (active !== wasActive) {
    setWasActive(active);
    if (active) setPhase(reduced ? 'engine' : 'spinup');
  }

  // The timer (and whoosh) are the actual external-system sync — scheduled here, with the
  // phase-advancing setState living inside the timeout's own callback.
  useEffect(() => {
    if (phase !== 'spinup') return undefined;
    if (soundOn) playFanWhoosh();
    const id = setTimeout(() => setPhase('engine'), SPINUP_MS);
    return () => clearTimeout(id);
  }, [phase, soundOn]);

  return (
    <div className={styles.demoWrap}>
      <p className={styles.demoLabel}>Live demo — fan spin-up &amp; engine wireframe</p>
      <div className={styles.coolerStage}>
        {phase === 'spinup' ? (
          <FanIcon />
        ) : (
          <Suspense fallback={<FanIcon />}>
            <EngineViewer spin={active && !reduced} />
          </Suspense>
        )}
      </div>
    </div>
  );
}

function FanIcon() {
  return (
    <div className={styles.fanIconWrap} aria-hidden="true">
      <svg viewBox="0 0 100 100" className={styles.fanIcon}>
        {[0, 90, 180, 270].map((deg) => (
          <ellipse key={deg} cx="50" cy="28" rx="10" ry="22" fill={theme.muted} transform={`rotate(${deg} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="8" fill={theme.accent} />
      </svg>
    </div>
  );
}
