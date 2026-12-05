import type { ComponentType, ReactNode } from 'react';
import { ProjectsIcon, GithubIcon, ResumeIcon, TerminalIcon, RecycleBinIcon, GamesIcon } from './icons/Icons';
import MyProjects from './apps/MyProjects';
import GithubApp from './apps/GithubApp';
import ResumeApp from './apps/ResumeApp';
import TerminalApp from './apps/TerminalApp';
import RecycleBin from './apps/RecycleBin';
import GamesFolder from './apps/GamesFolder';

export interface AppDef {
  id: string;
  title: string;
  icon: ReactNode;
  component: ComponentType;
  w: number;
  h: number;
}

/** The desktop's apps — icons on the desktop surface, the Start menu, and the window manager
 * (`desktopStore.ts`) all read from this one list. CLAUDE.md §5 Phase 4. */
export const APPS: AppDef[] = [
  { id: 'my-projects', title: 'My Projects', icon: <ProjectsIcon />, component: MyProjects, w: 460, h: 360 },
  { id: 'github', title: 'GitHub', icon: <GithubIcon />, component: GithubApp, w: 360, h: 420 },
  { id: 'resume', title: 'Résumé', icon: <ResumeIcon />, component: ResumeApp, w: 500, h: 480 },
  { id: 'terminal', title: 'Terminal', icon: <TerminalIcon />, component: TerminalApp, w: 560, h: 400 },
  { id: 'games', title: 'Games', icon: <GamesIcon />, component: GamesFolder, w: 420, h: 260 },
  { id: 'recycle-bin', title: 'Recycle Bin', icon: <RecycleBinIcon />, component: RecycleBin, w: 360, h: 320 },
];
