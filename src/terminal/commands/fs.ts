import { theme as siteTheme } from '../../app/theme';
import { plain, type Line } from '../line';
import { normalizePath, listDir, readFile, isDir } from '../fakeFs';
import { renderProjectDetail, renderProjectsList, findProject } from './content';
import type { CommandEnv, CommandHandler } from './types';
import { out } from './types';

const ACCENT = siteTheme.accent;

const ls: CommandHandler = (env) => {
  const showHidden = env.args.includes('-a');
  const positional = env.args.filter((a) => a !== '-a');
  const pathArg = positional[0];

  // `ls projects` / `ls projects software|hardware` doubles as the CLAUDE.md §5 project listing.
  if (pathArg === 'projects') {
    const category = positional[1] as 'software' | 'hardware' | undefined;
    return out(renderProjectsList(category));
  }

  const target = normalizePath(env.cwd, pathArg ?? '.');
  const listing = listDir(target, showHidden);
  if (!listing) return out([plain(`ls: cannot access '${pathArg ?? target}': no such file or directory`)]);
  if (!listing.isDir) return out([[{ text: listing.names[0], color: ACCENT }]]);
  const line: Line = listing.names.flatMap((name, i): Line =>
    i === 0 ? [{ text: name, color: ACCENT }] : [{ text: '  ' }, { text: name, color: ACCENT }],
  );
  return out([line]);
};

const cd: CommandHandler = (env) => {
  const target = normalizePath(env.cwd, env.args[0] ?? '/');
  if (!isDir(target)) {
    return out([plain(`cd: no such directory: ${env.args[0] ?? target}`)]);
  }
  env.setCwd(target);
  return out([]);
};

function catOrOpen(env: CommandEnv, isOpen: boolean): ReturnType<CommandHandler> {
  const arg = env.args[0];
  if (!arg) return out([plain(`usage: ${isOpen ? 'open' : 'cat'} <project|file>`)]);

  // Project slug/title works from anywhere, matching `open <project>` in CLAUDE.md §5.
  const project = findProject(arg);
  if (project) return out(renderProjectDetail(project.slug) ?? [plain('not found.')]);

  if (isOpen) return out([plain(`open: unknown project '${arg}'. try 'ls projects'.`)]);

  const target = normalizePath(env.cwd, arg);
  const content = readFile(target);
  if (!content) return out([plain(`cat: ${arg}: no such file`)]);
  return out(content);
}

export const fsCommands: Record<string, CommandHandler> = {
  ls,
  cd,
  cat: (env) => catOrOpen(env, false),
  open: (env) => catOrOpen(env, true),
};
