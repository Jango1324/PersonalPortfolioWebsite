import { useEffect, useState } from 'react';
import { profile } from '../../data/profile';
import { githubFallback, type GithubRepo } from '../../data/githubFallback';
import styles from './GithubApp.module.css';

const CACHE_KEY = 'zhangiros:github-repos';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

interface Cache {
  fetchedAt: number;
  repos: GithubRepo[];
}

function readCache(): GithubRepo[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cache = JSON.parse(raw) as Cache;
    if (Date.now() - cache.fetchedAt > CACHE_TTL_MS) return null;
    return cache.repos;
  } catch {
    return null;
  }
}

function writeCache(repos: GithubRepo[]): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ fetchedAt: Date.now(), repos } satisfies Cache));
  } catch {
    // ignore — private mode / disabled storage
  }
}

/** The GitHub desktop app — CLAUDE.md §5 Phase 4: "live repos for Jango1324 (cached, static
 * fallback)". Plain unauthenticated `fetch` against the public REST API (fine for a portfolio's
 * traffic), cached in localStorage for an hour, falling back to `githubFallback.ts` on any
 * failure (network error, rate limit) so the window is never empty. */
export default function GithubApp() {
  const [repos, setRepos] = useState<GithubRepo[] | null>(() => readCache());
  const [usingFallback, setUsingFallback] = useState(false);
  const [loading, setLoading] = useState(repos === null);

  useEffect(() => {
    if (repos !== null) return;
    let cancelled = false;
    fetch('https://api.github.com/users/Jango1324/repos?sort=updated&per_page=10')
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        return res.json();
      })
      .then((data: GithubRepo[]) => {
        if (cancelled) return;
        setRepos(data);
        writeCache(data);
      })
      .catch(() => {
        if (cancelled) return;
        setRepos(githubFallback);
        setUsingFallback(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [repos]);

  return (
    <div className={styles.wrap}>
      {loading && <p>loading repositories…</p>}
      {!loading &&
        repos?.map((repo) => (
          <div key={repo.name} className={styles.repo}>
            <a className={styles.repoName} href={repo.html_url} target="_blank" rel="noreferrer">
              {repo.name}
            </a>
            <div>{repo.description ?? 'no description.'}</div>
            <div className={styles.meta}>
              {repo.language ?? '—'} · ★ {repo.stargazers_count} · updated{' '}
              {new Date(repo.updated_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      {usingFallback && <p className={styles.note}>showing cached/offline data.</p>}
      <p className={styles.note}>
        <a href={profile.github} target="_blank" rel="noreferrer">
          view full profile ↗
        </a>
      </p>
    </div>
  );
}
