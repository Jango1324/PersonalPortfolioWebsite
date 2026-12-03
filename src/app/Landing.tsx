import { lazy, Suspense, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../state/store';
import { useDocumentMeta } from './useDocumentMeta';
import { isDebugMode } from '../scene/debugFlag';
import LoadingScreen from './LoadingScreen';
import ProjectPanel from '../panels/ProjectPanel';
import TerminalInputCapture from '../terminal/TerminalInputCapture';
import PlainTextTerminal from '../terminal/PlainTextTerminal';
import DotMatrixWordmark from './DotMatrixWordmark';
import styles from './Landing.module.css';

const Scene = lazy(() => import('../scene/Scene'));

const NAME_WORDS = ['MEIRBEK', 'ZHANGIR'];
const TAGLINE_WORDS = ['PERSONAL', 'WEBSITE'];
// Stable single-word arrays for the mobile-stacked variant — a fresh `[word]` literal on every
// render would otherwise invalidate DotMatrixWordmark's `useMemo` every time Landing re-renders.
const NAME_WORD_1 = [NAME_WORDS[0]];
const NAME_WORD_2 = [NAME_WORDS[1]];
const TAGLINE_WORD_1 = [TAGLINE_WORDS[0]];
const TAGLINE_WORD_2 = [TAGLINE_WORDS[1]];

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
  const back = useAppStore((s) => s.back);
  const reset = useAppStore((s) => s.reset);
  const toggleSound = useAppStore((s) => s.toggleSound);
  const introComplete = useAppStore((s) => s.introComplete);

  const isIdle = mode === 'idle';
  const debug = isDebugMode();

  // The two wordmark/rule blocks are visible (and scanning) from the very first frame — only
  // dim once we've actually settled into idle at least once and then left it. The pre-entrance
  // `introComplete === false` default must stay opaque so the faintly-lit 6%-grid shows
  // immediately, in sync with the PC's float-down — CLAUDE.md §3.5 "Typography" (Phase 2g).
  const leftIdle = introComplete && !isIdle;
  // Info row / action row keep the original Phase 2f/earlier fade-in: invisible until the
  // entrance settles, visible only while idle.
  const chromeVisible = introComplete && isIdle;

  // Esc backs out one step at a time — CLAUDE.md §3 "Open it up path": focus -> exploded, exploded -> idle.
  useEffect(() => {
    if (mode !== 'focus' && mode !== 'exploded') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') back();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, back]);

  return (
    <main className={styles.page}>
      <div className={styles.sceneLayer}>
        <Suspense fallback={<LoadingScreen />}>
          <Scene />
        </Suspense>
      </div>

      {/* Non-negotiable recruiter escape hatch — CLAUDE.md §1: always visible, in every mode,
          never part of the fading idle chrome below. */}
      <Link to="/resume" className={styles.skipLink}>
        Skip &rarr; plain résumé
      </Link>

      <div className={`${styles.frameChrome} ${leftIdle ? styles.dim : ''}`}>
        <div className={styles.rule} />
        <h1 className={styles.srOnly}>Meirbek Zhangir</h1>
        <div className={styles.wordmarkDesktop} aria-hidden="true">
          <DotMatrixWordmark words={NAME_WORDS} active={isIdle} />
        </div>
        <div className={styles.wordmarkMobile} aria-hidden="true">
          <DotMatrixWordmark words={NAME_WORD_1} active={isIdle} />
          <DotMatrixWordmark words={NAME_WORD_2} active={isIdle} />
        </div>
        <div className={styles.rule} />
      </div>

      <div className={`${styles.hud} ${chromeVisible ? styles.hudVisible : ''}`}>
        <div className={styles.infoRow}>
          <span className={styles.infoLeft}>Electrical Engineering @ UBC &middot; Developer</span>
          <span className={styles.infoCenter}>
            <i className={styles.pulseDot} aria-hidden="true" /> System Idle
          </span>
          <span className={styles.infoRight}>
            <span>Kelowna, BC</span>
            <button type="button" className={styles.soundLink} onClick={toggleSound} aria-pressed={soundOn}>
              Sound: {soundOn ? 'On' : 'Off'}
            </button>
          </span>
        </div>

        <div className={styles.middleBandSpacer} />

        <div className={styles.actionRow}>
          <button type="button" className={styles.button} onClick={powerOn} disabled={!isIdle}>
            Power on
          </button>

          {debug && (
            <p className={styles.modeReadout}>
              mode: <strong>{mode}</strong>
              {!isIdle && (
                <button type="button" className={styles.resetLink} onClick={reset}>
                  reset
                </button>
              )}
            </p>
          )}

          <button type="button" className={styles.button} onClick={openUp} disabled={!isIdle}>
            Open it up
          </button>
        </div>
      </div>

      <div className={`${styles.frameChrome} ${leftIdle ? styles.dim : ''}`}>
        <div className={styles.rule} />
        <p className={styles.srOnly}>Personal Website</p>
        <div className={styles.wordmarkDesktop} aria-hidden="true">
          <DotMatrixWordmark words={TAGLINE_WORDS} active={isIdle} />
        </div>
        <div className={styles.wordmarkMobile} aria-hidden="true">
          <DotMatrixWordmark words={TAGLINE_WORD_1} active={isIdle} />
          <DotMatrixWordmark words={TAGLINE_WORD_2} active={isIdle} />
        </div>
        <div className={styles.rule} />
      </div>

      {mode === 'exploded' && (
        <button type="button" className={styles.reassemble} onClick={back}>
          &larr; Reassemble
        </button>
      )}

      <ProjectPanel />
      <TerminalInputCapture />
      <PlainTextTerminal />
    </main>
  );
}
