import { useState } from 'react';
import { projects } from '../../data/projects';
import styles from './MyProjects.module.css';

/** The "My Projects" desktop app — CLAUDE.md §5 Phase 4. Reuses `src/data/projects.ts` directly,
 * the same single source of truth the terminal's `ls projects`/`open <project>` read from. */
export default function MyProjects() {
  const [selected, setSelected] = useState(projects[0]?.slug ?? '');
  const project = projects.find((p) => p.slug === selected);

  return (
    <div className={styles.wrap}>
      <div className={styles.list}>
        {projects.map((p) => (
          <button
            key={p.slug}
            type="button"
            className={`${styles.listItem} ${p.slug === selected ? styles.listItemActive : ''}`}
            onClick={() => setSelected(p.slug)}
          >
            {p.title}
          </button>
        ))}
      </div>
      <div className={styles.detail}>
        {project && (
          <>
            <h3>{project.title}</h3>
            <div className={styles.meta}>
              {project.dates}
              {project.location ? ` — ${project.location}` : ''} · {project.category}
            </div>
            <p>{project.summary}</p>
            <div>
              <strong>Stack:</strong> {project.stack.join(', ')}
            </div>
            <ul className={styles.bullets}>
              {project.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <div className={styles.links}>
              {project.links?.github && (
                <div>
                  <a href={project.links.github} target="_blank" rel="noreferrer">
                    GitHub ↗
                  </a>
                </div>
              )}
              {project.links?.demo && (
                <div>
                  <a href={project.links.demo} target="_blank" rel="noreferrer">
                    Demo / paper ↗
                  </a>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
