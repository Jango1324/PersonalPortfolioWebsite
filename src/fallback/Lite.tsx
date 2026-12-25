import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../state/store';
import { useTerminalStore } from '../terminal/terminalStore';
import { useDocumentMeta } from '../app/useDocumentMeta';
import DotMatrixWordmark from '../app/DotMatrixWordmark';
import { CASE_PART_ORDER, getPartContent } from '../data/partContent';
import type { PartId } from '../data/types';
import { setForced3D } from './detectLite';
import styles from './Lite.module.css';

const ProjectPanel = lazy(() => import('../panels/ProjectPanel'));
const TerminalInputCapture = lazy(() => import('../terminal/TerminalInputCapture'));
const PlainTextTerminal = lazy(() => import('../terminal/PlainTextTerminal'));
const Desktop = lazy(() => import('../desktop/Desktop'));

const NAME_WORDS = ['MEIRBEK', 'ZHANGIR'];
const TAGLINE_WORDS = ['PERSONAL', 'WEBSITE'];

/** Real renders of the 3D parts — `scripts/render-parts.mjs`, each isolated in its own scene via
 * `src/dev/PartRenderStage.tsx` rather than cropped from the assembled interior, so all 6 (not
 * just the ones whose on-screen position in the full scene could be pinned down precisely) get a
 * real, correctly-identified image. */
const PART_IMAGES: Partial<Record<PartId, string>> = {
  motherboard: '/lite/parts/motherboard.webp',
  ram: '/lite/parts/ram.webp',
  heatsinkFan: '/lite/parts/heatsinkFan.webp',
  soundCard: '/lite/parts/soundCard.webp',
  gpu: '/lite/parts/gpu.webp',
  psu: '/lite/parts/psu.webp',
};

const DEVICE_PATHS: Partial<Record<PartId, string>> = {
  motherboard: '/dev/motherboard',
  ram: '/dev/ram0',
  heatsinkFan: '/dev/fan0',
  soundCard: '/dev/snd0',
  gpu: '/dev/gpu0',
  psu: '/dev/psu0',
};

/**
 * The no-WebGL / `prefers-reduced-motion` / small-low-power-touch-screen fallback — CLAUDE.md §8.
 * Reuses the terminal engine, desktop, and project panel verbatim (all already DOM-only and keyed
 * off the same global `mode`, independent of the 3D scene) by jumping the store directly to the
 * `terminal`/`open` modes those components already know how to render, instead of going through
 * `powerOn()`/`openUp()` — which drive a GSAP timeline only the 3D `Scene` ever advances past
 * `facing`. The "Open it up" illustrated grid is new; everything else below it is shared code.
 */
export default function Lite({ onTry3D }: { onTry3D: () => void }) {
  useDocumentMeta({
    title: 'Zhangir Meirbek — Portfolio',
    description:
      'An interactive retro-PC portfolio for Zhangir Meirbek, electrical engineering student and developer. Power it on or open it up to explore.',
    path: '/',
  });

  const mode = useAppStore((s) => s.mode);
  const soundOn = useAppStore((s) => s.soundOn);
  const toggleSound = useAppStore((s) => s.toggleSound);
  const back = useAppStore((s) => s.back);
  const focusPart = useAppStore((s) => s.focusPart);

  const handlePowerOn = () => {
    useTerminalStore.setState({ plainTextMode: true });
    useAppStore.setState({ mode: 'terminal' });
  };
  const handleOpenItUp = () => useAppStore.setState({ mode: 'open' });
  const handleTry3D = () => {
    setForced3D();
    onTry3D();
  };

  const showingParts = mode === 'open' || mode === 'focus';

  return (
    <main className={styles.page}>
      <div className={styles.persistentCluster}>
        <Link to="/resume" className={styles.skipLink}>
          Skip &rarr; plain résumé
        </Link>
        <button type="button" className={styles.soundLink} onClick={toggleSound} aria-pressed={soundOn}>
          Sound: {soundOn ? 'On' : 'Off'}
        </button>
      </div>

      {mode === 'idle' && (
        <div className={styles.landing}>
          <h1 className={styles.srOnly}>Meirbek Zhangir</h1>
          <DotMatrixWordmark words={NAME_WORDS} active />
          <img
            src="/lite/pc-idle.webp"
            alt="A late-90s beige mid-tower PC with a CRT monitor, keyboard, and mouse"
            className={styles.pcImage}
            width={800}
            height={600}
          />
          <div className={styles.choices}>
            <button type="button" className={styles.choiceButton} onClick={handlePowerOn}>
              <span className={styles.icon} aria-hidden="true">
                &#9211;
              </span>
              Power on
              <span className={styles.hint}>&rarr; terminal</span>
            </button>
            <button type="button" className={styles.choiceButton} onClick={handleOpenItUp}>
              <span className={styles.icon} aria-hidden="true">
                &#9881;
              </span>
              Open it up
              <span className={styles.hint}>&rarr; hardware</span>
            </button>
          </div>
          <p className={styles.srOnly}>Personal Website</p>
          <DotMatrixWordmark words={TAGLINE_WORDS} active />
          <button type="button" className={styles.try3d} onClick={handleTry3D}>
            Try 3D anyway
          </button>
        </div>
      )}

      {showingParts && (
        <div className={styles.partsScreen}>
          <button type="button" className={styles.reassemble} onClick={back}>
            &larr; Close it up
          </button>
          <div className={styles.grid}>
            {CASE_PART_ORDER.map((id) => {
              const content = getPartContent(id);
              const image = PART_IMAGES[id];
              return (
                <button key={id} type="button" className={styles.card} onClick={() => focusPart(id)}>
                  {image ? (
                    <img src={image} alt="" className={styles.cardImage} width={480} height={360} />
                  ) : (
                    <div className={styles.cardPlaceholder} aria-hidden="true">
                      {DEVICE_PATHS[id]}
                    </div>
                  )}
                  <span className={styles.cardPath}>{DEVICE_PATHS[id]}</span>
                  <span className={styles.cardTitle}>{content.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        <ProjectPanel />
        <TerminalInputCapture />
        <PlainTextTerminal hasCrtFallback={false} />
      </Suspense>
      {mode === 'desktop' && (
        <Suspense fallback={null}>
          <Desktop />
        </Suspense>
      )}
    </main>
  );
}
