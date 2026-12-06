import type { PartId, Project, ProjectLinks, ProjectMedia } from './types';
import { projects } from './projects';
import { profile } from './profile';
import { skillGroups } from './skills';

/**
 * Unified shape the project panel (`panels/ProjectDetail.tsx`) renders — one shape for both
 * consumers (the open-case `focus` mode's `ProjectPanel.tsx` and the desktop's `MyProjects.tsx`),
 * per Phase 6b. Real `Project` entries map onto this directly (`projectToDetailContent`); PSU/RAM
 * aren't `Project` entries (they map to About/Education and Skills instead), so they're
 * synthesized from `profile.ts`/`skills.ts` in `getPartContent` below.
 */
export interface PartContent {
  id: string;
  slug: string;
  title: string;
  role?: string;
  dates?: string;
  location?: string;
  summary: string;
  bullets: string[];
  stack?: string[];
  hardwareSkills?: string[];
  media?: ProjectMedia[];
  links?: ProjectLinks;
}

/** The 6 clickable case parts, in CLAUDE.md §3's own component-table order — shared by
 * `Hotspot`/keyboard-nav ordering and `ProjectPanel.tsx`'s prev/next. */
export const CASE_PART_ORDER: PartId[] = ['soundCard', 'heatsinkFan', 'motherboard', 'gpu', 'psu', 'ram'];

export function projectToDetailContent(project: Project): PartContent {
  return {
    id: project.slug,
    slug: project.slug,
    title: project.title,
    role: project.role,
    dates: project.dates,
    location: project.location,
    summary: project.summary,
    bullets: project.bullets,
    stack: project.stack,
    hardwareSkills: project.hardwareSkills,
    media: project.media,
    links: project.links,
  };
}

/**
 * Content for the project panel, keyed by the same `PartId` the open PC case uses —
 * CLAUDE.md §3's component table. PSU and RAM aren't `Project` entries (About/Education and
 * Skills instead), so they're synthesized from `profile.ts`/`skills.ts` here rather than living
 * in `projects.ts`.
 */
export function getPartContent(id: PartId): PartContent {
  if (id === 'psu') {
    return {
      id,
      slug: 'about',
      title: 'About / Education',
      role: 'BASc Electrical Engineering · UBC Okanagan',
      dates: 'Aug 2025 – May 2029',
      location: profile.location,
      summary: profile.bio,
      bullets: [profile.degree, profile.openTo, `Based in ${profile.location}`],
      links: { github: profile.github, live: profile.linkedin },
    };
  }

  if (id === 'ram') {
    const [software, hardware] = [skillGroups.slice(0, 3), skillGroups.slice(3)];
    return {
      id,
      slug: 'skills',
      title: 'Skills',
      role: 'Hardware + software, side by side',
      summary: 'Same as the RAM sticks that hold it all — hardware and software sit side by side.',
      bullets: skillGroups.map((group) => `${group.label}: ${group.items.join(', ')}`),
      stack: software.flatMap((group) => group.items),
      hardwareSkills: hardware.flatMap((group) => group.items),
    };
  }

  const project = projects.find((p) => p.componentMesh === id);
  if (!project) {
    throw new Error(`No project or synthesized content found for part "${id}"`);
  }
  return projectToDetailContent(project);
}
