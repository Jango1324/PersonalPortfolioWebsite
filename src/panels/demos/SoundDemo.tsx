import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../../state/store';
import { prefersReducedMotion } from '../../scene/reducedMotion';
import { startChiptuneLoop, type Stoppable } from './chiptune';
import styles from './Demos.module.css';

/** Nod to JPod's real 6 themes (CLAUDE.md §7) — each just a CSS custom-property pair applied to
 * this widget only, independent of the terminal's own `theme <name>` command/palette. */
const JPOD_THEMES: { name: string; fg: string; bg: string; accent: string }[] = [
  { name: 'Green', fg: '#39ff88', bg: '#07140c', accent: '#0f3322' },
  { name: 'Amber', fg: '#ffb000', bg: '#160f04', accent: '#3a2608' },
  { name: 'Ice', fg: '#8fd8ff', bg: '#06121a', accent: '#13324a' },
  { name: 'Synthwave', fg: '#ff6ec7', bg: '#160620', accent: '#3a1248' },
  { name: 'Matrix', fg: '#2bff6a', bg: '#010a04', accent: '#063011' },
  { name: 'Paper', fg: '#1a1a1a', bg: '#e8e2cf', accent: '#cfc6a8' },
];

const TRACK = { title: 'ORIGINAL_DEMO.WAV', artist: 'JPod firmware', album: 'Side A', durationSec: 128 };

/**
 * Sound card micro-demo — JPod (CLAUDE.md §3 table). A mini 240×320 "TFT" widget echoing the
 * real device's progress bar / metadata / theme switcher, plus a short original WebAudio
 * chiptune loop while Sound is on. Phase 6b brief: "respect Sound and reduced motion; stop on
 * blur" — the progress bar/visualizer freeze under reduced motion, the loop only ever plays
 * while `active` (panel focused + tab visible) and `soundOn`.
 */
export default function SoundDemo({ active }: { active: boolean }) {
  const soundOn = useAppStore((s) => s.soundOn);
  const reduced = prefersReducedMotion();
  const [themeIndex, setThemeIndex] = useState(0);
  const [elapsed, setElapsed] = useState(34);
  const loopRef = useRef<Stoppable | null>(null);

  // Progress bar ticks forward while active, unless reduced motion asks for a static frame.
  useEffect(() => {
    if (!active || reduced) return undefined;
    const id = setInterval(() => {
      setElapsed((prev) => (prev + 1) % TRACK.durationSec);
    }, 1000);
    return () => clearInterval(id);
  }, [active, reduced]);

  // The chiptune loop — only while the panel is focused on this part, the tab is visible, and
  // Sound is on. Torn down on any of those flipping false, never left running in the background.
  useEffect(() => {
    if (!active || !soundOn) return undefined;
    loopRef.current = startChiptuneLoop();
    return () => {
      loopRef.current?.stop();
      loopRef.current = null;
    };
  }, [active, soundOn]);

  const theme = JPOD_THEMES[themeIndex];
  const progress = elapsed / TRACK.durationSec;
  const mm = Math.floor(elapsed / 60);
  const ss = String(elapsed % 60).padStart(2, '0');
  const totalMm = Math.floor(TRACK.durationSec / 60);
  const totalSs = String(TRACK.durationSec % 60).padStart(2, '0');

  return (
    <div className={styles.demoWrap}>
      <p className={styles.demoLabel}>Live demo — JPod TFT UI</p>
      <div
        className={styles.tft}
        style={{ '--tft-fg': theme.fg, '--tft-bg': theme.bg, '--tft-accent': theme.accent } as React.CSSProperties}
      >
        <div className={styles.tftTopBar}>
          <span>JPOD</span>
          <span>{theme.name.toUpperCase()}</span>
        </div>
        <div className={styles.tftArt} aria-hidden="true">
          <VisualizerBars active={active && !reduced} />
        </div>
        <div className={styles.tftMeta}>
          <p className={styles.tftTitle}>{TRACK.title}</p>
          <p className={styles.tftArtist}>
            {TRACK.artist} — {TRACK.album}
          </p>
        </div>
        <div className={styles.tftProgressTrack}>
          <div className={styles.tftProgressFill} style={{ width: `${progress * 100}%` }} />
        </div>
        <div className={styles.tftTimes}>
          <span>
            {mm}:{ss}
          </span>
          <span>
            {totalMm}:{totalSs}
          </span>
        </div>
      </div>
      <div className={styles.themeRow} role="group" aria-label="JPod theme switcher">
        {JPOD_THEMES.map((t, i) => (
          <button
            key={t.name}
            type="button"
            className={`${styles.themeSwatch} ${i === themeIndex ? styles.themeSwatchActive : ''}`}
            style={{ background: t.fg }}
            aria-label={`${t.name} theme`}
            aria-pressed={i === themeIndex}
            onClick={() => setThemeIndex(i)}
          />
        ))}
      </div>
      {!soundOn && <p className={styles.demoHint}>Turn Sound on to hear the chiptune loop.</p>}
    </div>
  );
}

function VisualizerBars({ active }: { active: boolean }) {
  // 8 bars with staggered, fixed per-bar heights animated via CSS — deterministic (no
  // Math.random in render) so SSR/hydration and reduced-motion freezes stay stable.
  const bars = [0.4, 0.7, 0.5, 0.9, 0.6, 0.8, 0.45, 0.65];
  return (
    <div className={styles.visualizer}>
      {bars.map((h, i) => (
        <span
          key={i}
          className={active ? styles.visBarActive : styles.visBar}
          style={{ '--bar-height': h, animationDelay: `${i * 0.09}s` } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
