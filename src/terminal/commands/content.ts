import { profile } from '../../data/profile';
import { projects } from '../../data/projects';
import { experience } from '../../data/experience';
import { skillGroups, certifications } from '../../data/skills';
import { credits } from '../../data/credits';
import { theme as siteTheme } from '../../app/theme';
import { plain, type Line } from '../line';

const ACCENT = siteTheme.accent;
const WARN = siteTheme.warn;

function heading(text: string): Line {
  return [{ text, color: ACCENT }];
}

export function findProject(slugOrTitle: string) {
  const needle = slugOrTitle.trim().toLowerCase();
  return projects.find((p) => p.slug === needle || p.title.toLowerCase() === needle);
}

export function renderWhoami(): Line[] {
  return [
    heading(`${profile.name} (${profile.pronouns})`),
    plain(profile.bio),
    plain(''),
    [{ text: profile.degree }],
    [{ text: profile.location }],
    [{ text: profile.openTo, color: WARN }],
  ];
}

export function renderProjectsList(filter?: 'software' | 'hardware'): Line[] {
  const list = filter ? projects.filter((p) => p.category === filter) : projects;
  const lines: Line[] = [heading(filter ? `${filter} projects:` : 'all projects:')];
  for (const p of list) {
    lines.push([
      { text: `  ${p.slug}`, color: ACCENT },
      { text: `  — ${p.title} (${p.dates})` },
    ]);
  }
  lines.push(plain(''));
  lines.push(plain(`'open <project>' or 'cat <project>' for details.`));
  return lines;
}

export function renderProjectDetail(slug: string): Line[] | null {
  const project = findProject(slug);
  if (!project) return null;
  const lines: Line[] = [
    heading(project.title),
    [{ text: `${project.dates}${project.location ? ' — ' + project.location : ''}` }],
    plain(''),
    plain(project.summary),
    plain(''),
    [{ text: 'stack: ', color: ACCENT }, { text: project.stack.join(', ') }],
  ];
  for (const bullet of project.bullets) {
    lines.push([{ text: '  - ' }, { text: bullet }]);
  }
  if (project.links?.github) lines.push([{ text: 'github: ', color: ACCENT }, { text: project.links.github }]);
  if (project.links?.demo) lines.push([{ text: 'demo:   ', color: ACCENT }, { text: project.links.demo }]);
  if (project.idleDetail) lines.push([{ text: 'idle detail: ', color: siteTheme.muted }, { text: project.idleDetail }]);
  return lines;
}

export function renderExperience(): Line[] {
  const lines: Line[] = [heading('experience:')];
  for (const e of experience) {
    lines.push(plain(''));
    lines.push([
      { text: `${e.role} @ ${e.company}`, color: ACCENT },
      { text: `  (${e.dates})` },
    ]);
    lines.push([{ text: e.location }]);
    for (const bullet of e.bullets) lines.push([{ text: '  - ' }, { text: bullet }]);
    if (e.link) lines.push([{ text: 'link: ', color: ACCENT }, { text: e.link }]);
  }
  return lines;
}

export function renderResearch(): Line[] {
  const research = projects.filter((p) => p.research);
  if (research.length === 0) return [plain('no research entries yet.')];
  const lines: Line[] = [heading('research:')];
  for (const p of research) {
    lines.push(plain(''));
    lines.push([{ text: p.title, color: ACCENT }, { text: `  (${p.dates})` }]);
    lines.push(plain(p.summary));
    if (p.links?.demo) lines.push([{ text: 'paper: ', color: ACCENT }, { text: p.links.demo }]);
  }
  return lines;
}

export function renderSkills(): Line[] {
  const lines: Line[] = [heading('skills:')];
  for (const group of skillGroups) {
    lines.push([{ text: `${group.label}: `, color: ACCENT }, { text: group.items.join(', ') }]);
  }
  lines.push(plain(''));
  lines.push(heading('certifications:'));
  for (const c of certifications) {
    lines.push([{ text: `  ${c.name}` }, { text: ` — ${c.issuer}`, color: siteTheme.muted }]);
  }
  return lines;
}

export function renderEducation(): Line[] {
  return [heading('education:'), plain(profile.degree), plain(profile.openTo, WARN)];
}

export function renderContact(): Line[] {
  return [
    heading('contact:'),
    [{ text: 'email:    ', color: ACCENT }, { text: profile.email }],
    [{ text: 'github:   ', color: ACCENT }, { text: profile.github }],
    [{ text: 'linkedin: ', color: ACCENT }, { text: profile.linkedin }],
  ];
}

export function renderCredits(): Line[] {
  const lines: Line[] = [heading('asset credits (CLAUDE.md §3/§8):')];
  for (const c of credits) {
    lines.push(plain(''));
    lines.push([{ text: c.title, color: ACCENT }, { text: ` — ${c.author}` }]);
    lines.push([{ text: c.sourceUrl }]);
    lines.push([{ text: `${c.licence} — ${c.changes}`, color: siteTheme.muted }]);
  }
  return lines;
}
