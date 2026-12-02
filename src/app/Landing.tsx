import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../state/store';
import { useDocumentMeta } from './useDocumentMeta';
import { isDebugMode } from '../scene/debugFlag';
import LoadingScreen from './LoadingScreen';
import styles from './Landing.module.css';

const Scene = lazy(() => import('../scene/Scene'));

export default function Landing() {
  useDocumentMeta({
    title: 'Zhangir Meirbek — Portfolio',
    description:
      'An interactive retro-PC portfolio for Zhangir Meirbek, electrical engineering student and developer. Power it on or open it up to explore.',
    path: '/',
  });

  const mode = useAppStore((s) => s.mode);
  const soundOn = useAppStore((s) => s.soundOn);
  const powerOn = useAppStore((s) => s.powerOn);
  const openUp = useAppStore((s) => s.openUp);
  const reset = useAppStore((s) => s.reset);
  const toggleSound = useAppStore((s) => s.toggleSound);
  const introComplete = useAppStore((s) => s.introComplete);

  const isIdle = mode === 'idle';
  const debug = isDebugMode();

  return (
    <main className={styles.page}>
      <div className={styles.sceneLayer}>
        <Suspense fallback={<LoadingScreen />}>
          <Scene />
        </Suspense>
      </div>

      <Link to="/resume" className={styles.skipLink}>
        Skip &rarr; plain résumé
      </Link>

      <button
        type="button"
        className={styles.soundToggle}
        onClick={toggleSound}
        aria-pressed={soundOn}
      >
        Sound: {soundOn ? 'On' : 'Off'}
      </button>

      <div className={`${styles.hud} ${introComplete ? styles.hudVisible : ''}`}>
        <h1 className={styles.title}>An old PC, somehow still running.</h1>
        <p className={styles.subtitle}>
          Zhangir Meirbek — developer and electrical engineer. Power it on to explore the software
          side, or open it up to see what&rsquo;s inside.
        </p>

        <div className={styles.actions}>
          <button type="button" className={styles.button} onClick={powerOn} disabled={!isIdle}>
            Power on
          </button>
          <button type="button" className={styles.button} onClick={openUp} disabled={!isIdle}>
            Open it up
          </button>
        </div>

        {debug && (
          <>
            <p className={styles.modeReadout}>
              mode: <strong>{mode}</strong>
            </p>

            {!isIdle && (
              <button type="button" className={styles.resetLink} onClick={reset}>
                reset
              </button>
            )}
          </>
        )}
      </div>
    </main>
  );
}
