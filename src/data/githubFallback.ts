/** Static fallback shown by the desktop GitHub app (CLAUDE.md §5 Phase 4) if the live
 * `api.github.com/users/Jango1324/repos` fetch fails or is rate-limited. Kept intentionally
 * small — just enough that the window never shows empty. */
export interface GithubRepo {
  name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  language: string | null;
  updated_at: string;
}

export const githubFallback: GithubRepo[] = [
  {
    name: 'PersonalPortfolioWebsite',
    html_url: 'https://github.com/Jango1324/PersonalPortfolioWebsite',
    description: 'This site — a retro-PC portfolio built with React, three.js, and TypeScript.',
    stargazers_count: 0,
    language: 'TypeScript',
    updated_at: new Date().toISOString(),
  },
];
