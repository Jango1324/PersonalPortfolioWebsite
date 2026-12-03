import { useAppStore } from '../state/store';
import { getPartContent } from '../data/partContent';
import styles from './ProjectPanel.module.css';

/**
 * Slide-in panel shown in `focus` mode — CLAUDE.md §3 "Open it up path":
 * "click eases the camera closer to the part and opens the project panel".
 *
 * TODO: each part's own micro-demo isn't implemented yet — no spec for what
 * it should be exists in the repo. Add it here once Zhangir describes it.
 */
export default function ProjectPanel() {
  const mode = useAppStore((s) => s.mode);
  const focusedPart = useAppStore((s) => s.focusedPart);
  const back = useAppStore((s) => s.back);

  const open = mode === 'focus' && !!focusedPart;
  const content = focusedPart ? getPartContent(focusedPart) : null;

  return (
    <aside className={`${styles.panel} ${open ? styles.open : ''}`} aria-hidden={!open}>
      {content && (
        <>
          <button type="button" className={styles.close} onClick={back} aria-label="Close panel">
            ✕
          </button>
          <h2 className={styles.title}>{content.title}</h2>
          {content.meta && <p className={styles.meta}>{content.meta}</p>}
          <p className={styles.summary}>{content.summary}</p>
          <ul className={styles.bullets}>
            {content.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          {content.stack && content.stack.length > 0 && <p className={styles.stack}>{content.stack.join(' · ')}</p>}
          {content.links && (content.links.github || content.links.demo) && (
            <p className={styles.links}>
              {content.links.github && (
                <a href={content.links.github} target="_blank" rel="noreferrer">
                  GitHub
                </a>
              )}
              {content.links.demo && (
                <a href={content.links.demo} target="_blank" rel="noreferrer">
                  Demo
                </a>
              )}
            </p>
          )}
          <button type="button" className={styles.back} onClick={back}>
            &larr; Back to the teardown
          </button>
        </>
      )}
    </aside>
  );
}
