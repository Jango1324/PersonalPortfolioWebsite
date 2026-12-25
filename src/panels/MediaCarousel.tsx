import { useState } from 'react';
import type { ProjectMedia } from '../data/types';
import { prefersReducedMotion } from '../scene/reducedMotion';
import styles from './MediaCarousel.module.css';

/**
 * The project panel's media area — Phase 6b brief: "image carousel and/or a muted looping video
 * ... If files are missing, show a tasteful placeholder card with 'media coming soon'." No real
 * assets have landed under `public/projects/<slug>/` yet (see README "Content checklist"), so in
 * practice every slide currently falls through to the placeholder via its own `onError` — the
 * carousel itself (arrows, dot indicators, keyboard) is still fully exercised.
 */
export default function MediaCarousel({ media }: { media?: ProjectMedia[] }) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const reduced = prefersReducedMotion();

  if (!media || media.length === 0) return null;

  const clampedIndex = Math.min(index, media.length - 1);
  const current = media[clampedIndex];
  const showPlaceholder = failed[clampedIndex];

  const goPrev = () => setIndex((i) => (i - 1 + media.length) % media.length);
  const goNext = () => setIndex((i) => (i + 1) % media.length);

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

        {media.length > 1 && (
          <>
            <button type="button" className={styles.arrow} style={{ left: 0 }} onClick={goPrev} aria-label="Previous media">
              ‹
            </button>
            <button type="button" className={styles.arrow} style={{ right: 0 }} onClick={goNext} aria-label="Next media">
              ›
            </button>
          </>
        )}
      </div>

      {media.length > 1 && (
        <div className={styles.dots} role="tablist" aria-label="Media slides">
          {media.map((m, i) => (
            <button
              key={m.src}
              type="button"
              role="tab"
              aria-selected={i === clampedIndex}
              aria-label={`Slide ${i + 1} of ${media.length}`}
              className={`${styles.dot} ${i === clampedIndex ? styles.dotActive : ''}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
