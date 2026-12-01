import { Link } from 'react-router-dom';
import { profile } from '../data/profile';
import styles from './ResumePage.module.css';

/**
 * Phase 0 stub — proves routing works end-to-end.
 * Full layout, SEO metadata, and Lighthouse pass are Phase 1 (see PROMPTS.md).
 */
export default function ResumePage() {
  return (
    <main className={styles.page}>
      <Link to="/" className={styles.backLink}>
        &larr; Back to the laptop
      </Link>

      <h1 className={styles.name}>{profile.name}</h1>
      <p className={styles.meta}>
        {profile.location} · {profile.degree} · {profile.openTo}
      </p>
      <p className={styles.bio}>{profile.bio}</p>

      <p className={styles.note}>TODO (Phase 1): full résumé content, styling, and SEO.</p>
    </main>
  );
}
