import { projects } from '../data/projects';
import type { Line } from './line';
import {
  renderWhoami,
  renderExperience,
  renderSkills,
  renderEducation,
  renderContact,
  renderProjectDetail,
} from './commands/content';
import { plain } from './line';

/**
 * A small, static filesystem illusion for `ls`/`cd`/`cat`/`pwd` — CLAUDE.md §5. Not a general
 * VFS: every "file" just renders the same `src/data/*`-backed content the dedicated commands
 * (`whoami`, `experience`, `open <project>`, …) already produce, so there's exactly one source
 * of truth per piece of content.
 */
interface DirEntry {
  type: 'dir';
  children: string[];
  hiddenChildren?: string[];
}
interface FileEntry {
  type: 'file';
  render: () => Line[];
}
type FsEntry = DirEntry | FileEntry;

const PROJECT_SLUGS = projects.map((p) => p.slug);

const TREE: Record<string, FsEntry> = {
  '/': { type: 'dir', children: ['projects', 'about.txt', 'experience.txt', 'skills.txt', 'education.txt', 'contact.txt'], hiddenChildren: ['.secrets'] },
  '/projects': { type: 'dir', children: [...PROJECT_SLUGS] },
  '/about.txt': { type: 'file', render: renderWhoami },
  '/experience.txt': { type: 'file', render: renderExperience },
  '/skills.txt': { type: 'file', render: renderSkills },
  '/education.txt': { type: 'file', render: renderEducation },
  '/contact.txt': { type: 'file', render: renderContact },
  '/.secrets': {
    type: 'file',
    render: () => [
      plain('you found .secrets — nothing classified, just:'),
      plain('  - the fan goes brrrr when you type the konami code'),
      plain("  - 'sudo hire-me' actually works (try it)"),
      plain('  - this whole OS is a single React + three.js app pretending very hard'),
    ],
  },
};

for (const slug of PROJECT_SLUGS) {
  TREE[`/projects/${slug}`] = { type: 'file', render: () => renderProjectDetail(slug) ?? [plain('not found.')] };
}

export function normalizePath(cwd: string, input: string): string {
  const absolute = input.startsWith('/') ? input : `${cwd === '/' ? '' : cwd}/${input}`;
  const parts = absolute.split('/').filter(Boolean);
  const stack: string[] = [];
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') stack.pop();
    else stack.push(part);
  }
  return '/' + stack.join('/');
}

export function getEntry(path: string): FsEntry | null {
  return TREE[path] ?? null;
}

export function listDir(path: string, showHidden: boolean): { names: string[]; isDir: boolean } | null {
  const entry = getEntry(path);
  if (!entry) return null;
  if (entry.type !== 'dir') return { names: [path.split('/').pop() ?? path], isDir: false };
  const names = showHidden ? [...entry.children, ...(entry.hiddenChildren ?? [])] : entry.children;
  return { names, isDir: true };
}

export function readFile(path: string): Line[] | null {
  const entry = getEntry(path);
  if (!entry || entry.type !== 'file') return null;
  return entry.render();
}

export function isDir(path: string): boolean {
  return getEntry(path)?.type === 'dir';
}
