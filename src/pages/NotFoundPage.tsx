import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../app/useDocumentMeta';
import styles from './NotFoundPage.module.css';

/**
 * The 404 page — CLAUDE.md §3.5/§8 "A 404 page styled as a kernel panic." A static DOM page (no
 * 3D, no terminal-store boot sequence) rather than reusing the real terminal, since a route that
 * by definition didn't match anything shouldn't also depend on the 3D chunk ever loading.
 */
export default function NotFoundPage() {
  useDocumentMeta({
    title: '404 — Kernel Panic — Zhangir Meirbek',
    description: 'Page not found.',
    path: '/404',
  });
  const attemptedPath = typeof window !== 'undefined' ? window.location.pathname : '';

  return (
    <main className={styles.page}>
      <pre className={styles.panic}>
        {'*** STOP: 0x0000DEAD (ROUTE_NOT_FOUND, 0x00000000, 0x00000000, 0x00000000)\n\n'}
        {`A fatal exception has occurred at ${attemptedPath}.\n`}
        {'The requested route could not be mapped to any known page.\n\n'}
        {'*** Zhangir_OS has halted. Physical memory dump: 0% complete.\n'}
        {'*** If this is the first time you have seen this screen, this is not actually\n'}
        {'*** that worrying — just a typo, a dead link, or a page that moved.\n'}
      </pre>
      <Link to="/" className={styles.reboot}>
        [ reboot ]
      </Link>
    </main>
  );
}
