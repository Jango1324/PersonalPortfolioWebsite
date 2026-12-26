import { useState } from 'react';
import type { ProjectMedia } from '../data/types';
import { prefersReducedMotion } from '../scene/reducedMotion';
import styles from './MediaCarousel.module.css';

/**
 * The project panel's media area — Phase 6b brief: "image carousel and/or a muted looping video
 * ... If files are missing, show a tasteful placeholder card with 'media coming soon'." Slides
 * without a real asset still fall through to the placeholder via their own `onError`. `video-embed`
 * slides (a YouTube/Drive-hosted demo) render as a click-to-play facade instead: a local thumbnail
 * + play button, swapping to the real iframe only once clicked, plus an always-visible "open in
 * new tab" fallback — never an autoplaying third-party iframe sitting in the panel by default.
 */
export default function MediaCarousel({ media }: { media?: ProjectMedia[] }) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const reduced = prefersReducedMotion();

  // `media` is a stable per-project array reference (straight from `projects.ts`), so this only
  // differs from `prevMedia` on an actual project switch (prev/next inside the panel, or a
  // different My Projects row) — not on every re-render. Without resetting here, leaving a later
  // slide/a playing video on one project leaks into whichever project is opened next. Adjusted
  // during render (same "storing information from previous renders" pattern ProjectPanel.tsx
  // already uses) rather than in an effect, since this is derived state, not a sync with an
  // external system.
  const [prevMedia, setPrevMedia] = useState(media);
  if (media !== prevMedia) {
    setPrevMedia(media);
    setIndex(0);
    setFailed({});
    setPlayingIndex(null);
  }

  if (!media || media.length === 0) return null;

  const clampedIndex = Math.min(index, media.length - 1);
  const current = media[clampedIndex];
  const showPlaceholder = failed[clampedIndex];
  const isPlaying = playingIndex === clampedIndex;

  const goPrev = () => {
    setPlayingIndex(null);
    setIndex((i) => (i - 1 + media.length) % media.length);
  };
  const goNext = () => {
    setPlayingIndex(null);
    setIndex((i) => (i + 1) % media.length);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <div className={styles.carousel} role="group" aria-label="Project media" onKeyDown={onKeyDown}>
      <div className={styles.stage}>
        {showPlaceholder ? (
          <div className={styles.placeholder}>
            <span className={styles.placeholderIcon} aria-hidden="true">
              ▦
            </span>
            <span>Media coming soon</span>
          </div>
        ) : current.type === 'video-embed' ? (
          isPlaying ? (
            <iframe
              key={current.embedSrc}
              className={styles.media}
              src={current.embedSrc}
              title={current.alt}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              onError={() => setFailed((f) => ({ ...f, [clampedIndex]: true }))}
            />
          ) : (
            <button
              type="button"
              className={styles.facade}
              onClick={() => setPlayingIndex(clampedIndex)}
              aria-label={`Play video: ${current.alt}`}
            >
              <img
                className={styles.media}
                src={current.src}
                alt={current.alt}
                loading="lazy"
                onError={() => setFailed((f) => ({ ...f, [clampedIndex]: true }))}
              />
              <span className={styles.playButton} aria-hidden="true">
                ▶
              </span>
            </button>
          )
        ) : current.type === 'video' ? (
          <video
            key={current.src}
            className={styles.media}
            src={current.src}
            muted
            loop
            playsInline
            autoPlay={!reduced}
            controls={reduced}
            aria-label={current.alt}
            onError={() => setFailed((f) => ({ ...f, [clampedIndex]: true }))}
          />
        ) : (
          <img
            key={current.src}
            className={styles.media}
            src={current.src}
            alt={current.alt}
            loading="lazy"
            onError={() => setFailed((f) => ({ ...f, [clampedIndex]: true }))}
          />
        )}

        {current.type === 'video-embed' && current.externalUrl && !showPlaceholder && (
          <a
            className={styles.openNewTab}
            href={current.externalUrl}
            target="_blank"
            rel="noreferrer"
          >
            Open in new tab ↗
          </a>
        )}

        {media.length > 1 && (
          <>
            <button
              type="button"
              className={styles.arrow}
              style={{ left: 0 }}
              onClick={goPrev}
              aria-label="Previous media"
            >
              ‹
            </button>
            <button
              type="button"
              className={styles.arrow}
              style={{ right: 0 }}
              onClick={goNext}
              aria-label="Next media"
            >
              ›
            </button>
          </>
        )}
      </div>

      {media.length > 1 && (
        <div className={styles.dots} role="tablist" aria-label="Media slides">
          {media.map((m, i) => (
            <button
              key={`${m.type}-${i}`}
              type="button"
              role="tab"
              aria-selected={i === clampedIndex}
              aria-label={`Slide ${i + 1} of ${media.length}`}
              className={`${styles.dot} ${i === clampedIndex ? styles.dotActive : ''}`}
              onClick={() => {
                setPlayingIndex(null);
                setIndex(i);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
