import { useState } from 'react';
import { projects } from '../../data/projects';
import { projectToDetailContent } from '../../data/partContent';
import ProjectDetail from '../../panels/ProjectDetail';
import styles from './MyProjects.module.css';

/** The "My Projects" desktop app — CLAUDE.md §5 Phase 4. Reuses `src/data/projects.ts` directly,
 * the same single source of truth the terminal's `ls projects`/`open <project>` read from.
 * Phase 6b: the detail pane is now the same shared `ProjectDetail` the 3D teardown's
 * `ProjectPanel.tsx` uses — role, "What I built" bullets, Stack/Hardware chips, media carousel,
 * links, prev/next — so this window and the case-opening panel are genuinely the same panel, not
 * two parallel implementations. No micro-demo here: those are keyed to "a part focused" inside
 * the open case, which isn't this window's context. */
export default function MyProjects() {
  const [selected, setSelected] = useState(projects[0]?.slug ?? '');
  const index = projects.findIndex((p) => p.slug === selected);
  const project = index >= 0 ? projects[index] : undefined;

  const goTo = (i: number) => setSelected(projects[(i + projects.length) % projects.length].slug);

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
          <ProjectDetail
            content={projectToDetailContent(project)}
            onPrev={() => goTo(index - 1)}
            onNext={() => goTo(index + 1)}
            prevLabel={projects[(index - 1 + projects.length) % projects.length].title}
            nextLabel={projects[(index + 1) % projects.length].title}
          />
        )}
      </div>
    </div>
  );
}
