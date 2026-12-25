import styles from './ResumeApp.module.css';

/** The Résumé desktop app — CLAUDE.md §5 Phase 4: embeds the existing `/resume` page (the
 * recruiter escape hatch, CLAUDE.md §1) in a window rather than re-implementing it. */
export default function ResumeApp() {
  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <a href="/resume" target="_blank" rel="noreferrer">
          open in new tab ↗
        </a>
        <a href="/Zhangir_Meirbek_Resume.pdf" download>
          download PDF ↓
        </a>
      </div>
      <iframe className={styles.frame} src="/resume" title="Résumé" />
    </div>
  );
}
