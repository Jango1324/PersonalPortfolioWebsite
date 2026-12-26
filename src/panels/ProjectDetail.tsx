import type { ReactNode } from 'react';
import type { PartContent } from '../data/partContent';
import MediaCarousel from './MediaCarousel';
import styles from './ProjectDetail.module.css';

const LINK_LABELS: { key: 'github' | 'demo' | 'paper' | 'live' | 'pdf'; label: string }[] = [
  { key: 'github', label: 'GitHub' },
  { key: 'demo', label: 'Demo' },
  { key: 'paper', label: 'Paper' },
  { key: 'live', label: 'Live' },
  { key: 'pdf', label: 'PDF' },
];

export interface ProjectDetailProps {
  content: PartContent;
  /** The part's micro-demo (`demos/MicroDemo.tsx`) — omitted for consumers that aren't the
   * open-case `focus` view (e.g. the desktop's My Projects, which isn't "a part focused"). */
  demo?: ReactNode;
  onPrev?: () => void;
  onNext?: () => void;
  prevLabel?: string;
  nextLabel?: string;
}

/**
 * The shared project panel body — Phase 6b: "used by the open-case parts AND by the desktop's
 * My Projects windows". Title/role/dates/summary, "What I built" bullets, Stack + Hardware/Skills
 * chip rows, an optional micro-demo slot, the media carousel (or its placeholder), a links row,
 * and prev/next navigation. `ProjectPanel.tsx` wraps this in the slide-in/bottom-sheet chrome for
 * the 3D teardown; `MyProjects.tsx` renders it inline inside its window body.
 */
export default function ProjectDetail({
  content,
  demo,
  onPrev,
  onNext,
  prevLabel,
  nextLabel,
}: ProjectDetailProps) {
  const metaLine = [content.location, content.dates].filter(Boolean).join(' · ');
  const links = content.links ?? {};
  const hasLinks = LINK_LABELS.some(({ key }) => links[key]);

  return (
    <div className={styles.detail}>
      <h2 className={styles.title}>{content.title}</h2>
      {content.role && <p className={styles.role}>{content.role}</p>}
      {metaLine && <p className={styles.meta}>{metaLine}</p>}
      <p className={styles.summary}>{content.summary}</p>

      {content.bullets.length > 0 && (
        <section className={styles.section}>
          <h3 className={styles.sectionHeading}>What I built</h3>
          <ul className={styles.bullets}>
            {content.bullets.slice(0, 5).map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </section>
      )}

      {content.stack && content.stack.length > 0 && (
        <section className={styles.section}>
          <h3 className={styles.sectionHeading}>Stack</h3>
          <ChipRow items={content.stack} />
        </section>
      )}

      {content.hardwareSkills && content.hardwareSkills.length > 0 && (
        <section className={styles.section}>
          <h3 className={styles.sectionHeading}>Hardware / Skills</h3>
          <ChipRow items={content.hardwareSkills} />
        </section>
      )}

      {demo && <section className={styles.section}>{demo}</section>}

      <MediaCarousel media={content.media} />

      {hasLinks && (
        <p className={styles.links}>
          {LINK_LABELS.map(({ key, label }) =>
            links[key] ? (
              <a key={key} href={links[key]} target="_blank" rel="noreferrer">
                {label}
              </a>
            ) : null,
          )}
        </p>
      )}

      {(onPrev || onNext) && (
        <nav className={styles.prevNext} aria-label="Other projects">
          <button type="button" className={styles.navButton} onClick={onPrev} disabled={!onPrev}>
            &larr; {prevLabel ?? 'Prev'}
          </button>
          <button type="button" className={styles.navButton} onClick={onNext} disabled={!onNext}>
            {nextLabel ?? 'Next'} &rarr;
          </button>
        </nav>
      )}
    </div>
  );
}

function ChipRow({ items }: { items: string[] }) {
  return (
    <ul className={styles.chipRow}>
      {items.map((item) => (
        <li key={item} className={styles.chip}>
          {item}
        </li>
      ))}
    </ul>
  );
}
