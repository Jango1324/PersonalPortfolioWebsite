import type { PartId, ProjectLinks } from './types';
import { projects } from './projects';
import { profile } from './profile';
import { skillGroups } from './skills';

export interface PartContent {
  id: PartId;
  title: string;
  meta?: string;
  summary: string;
  bullets: string[];
  stack?: string[];
  links?: ProjectLinks;
}

/**
 * Content for the project panel (`panels/ProjectPanel.tsx`), keyed by the
 * same `PartId` the 3D exploded view uses — CLAUDE.md §3's component table.
 * PSU and RAM aren't `Project` entries (they map to About/Education and
 * Skills instead), so they're synthesized from `profile.ts`/`skills.ts`
 * here rather than living in `projects.ts`.
 */
export function getPartContent(id: PartId): PartContent {
  if (id === 'psu') {
    return {
      id,
      title: 'About / Education',
      meta: profile.degree,
      summary: profile.bio,
      bullets: [profile.degree, profile.openTo, profile.location],
    };
  }

  if (id === 'ram') {
    return {
      id,
      title: 'Skills',
      summary: 'Hardware and software, side by side — same as the RAM sticks that hold it all.',
      bullets: skillGroups.map((group) => `${group.label}: ${group.items.join(', ')}`),
    };
  }

  const project = projects.find((p) => p.componentMesh === id);
  if (!project) {
    throw new Error(`No project or synthesized content found for part "${id}"`);
  }
  return {
    id,
    title: project.title,
    meta: [project.location, project.dates].filter(Boolean).join(' · '),
    summary: project.summary,
    bullets: project.bullets,
    stack: project.stack,
    links: project.links,
  };
}
