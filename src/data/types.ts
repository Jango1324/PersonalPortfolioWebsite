export interface Person {
  name: string;
  pronouns: string;
  location: string;
  degree: string;
  openTo: string;
  email: string;
  github: string;
  linkedin: string;
  bio: string;
}

export type ProjectCategory = 'software' | 'hardware';

/** Hardware projects map onto one named mesh group inside the open PC case (CLAUDE.md §3). The
 * non-project set-dressing ids (`hdd`/`cdromDrive`/`floppyDrive`/`ribbonCables`) are included too,
 * purely so `Hotspot`'s shared `hoveredPart` plumbing can address them — they never resolve to
 * real content via `getPartContent` (hover-only device callouts). The webcam (Phase 6: a static
 * CRT accessory, no longer tied to a project or focusable) is intentionally not a `PartId`. */
export type PartId =
  | 'soundCard'
  | 'heatsinkFan'
  | 'motherboard'
  | 'psu'
  | 'ram'
  | 'gpu'
  | 'hdd'
  | 'cdromDrive'
  | 'floppyDrive'
  | 'ribbonCables';

export interface ProjectLinks {
  github?: string;
  demo?: string;
  /** A paper/publication link, e.g. UniToMBench's arXiv page. */
  paper?: string;
  /** A deployed/live link, distinct from a recorded `demo`. */
  live?: string;
  /** A directly-hosted PDF under `public/`, e.g. a co-authored paper — distinct from `paper`,
   * which is usually an external publication page (arXiv, a journal, …). */
  pdf?: string;
}

/** One media item for a project panel's carousel — CLAUDE.md §7: "photos, short muted looping
 * MP4/WebM demos, CAD renders", living under `public/projects/<slug>/`. `MediaCarousel.tsx`
 * falls back to a placeholder card per-item if the file 404s, so these can be declared ahead of
 * the real asset landing (see README "Content checklist"). */
export interface ProjectMedia {
  type: 'image' | 'video' | 'video-embed';
  /** Path under `public/`, e.g. `/projects/jpod/device-01.webp`. For `video-embed`, the local
   * thumbnail shown before the viewer clicks play (never hotlinked from the video host). */
  src: string;
  alt: string;
  /** `video-embed` only: the iframe `src` to swap in once the viewer clicks play — a
   * youtube-nocookie.com or Google Drive `/preview` URL, not the page the link itself points to. */
  embedSrc?: string;
  /** `video-embed` only: the original watch-page URL, for the "open in new tab" fallback shown
   * alongside the facade (also used if the embed itself fails to load). */
  externalUrl?: string;
}

export interface Project {
  slug: string;
  title: string;
  category: ProjectCategory;
  /** One-line role/title shown under the project title in the panel, e.g. "Full Stack Developer". */
  role: string;
  dates: string;
  location?: string;
  summary: string;
  /** Software/tooling chips — rendered under the panel's "Stack" heading. */
  stack: string[];
  /** Hardware parts/protocols/physical skills, kept distinct from `stack` — rendered under the
   * panel's "Hardware / Skills" heading. Omit for purely-software projects. */
  hardwareSkills?: string[];
  bullets: string[];
  links?: ProjectLinks;
  media?: ProjectMedia[];
  /** Only set for hardware projects — the 3D part they live on and its idle animation note. */
  componentMesh?: PartId;
  idleDetail?: string;
  /** Surfaced in the résumé's Research section instead of Software/Hardware. */
  research?: boolean;
}

export interface Experience {
  company: string;
  role: string;
  location: string;
  dates: string;
  bullets: string[];
  stack: string[];
  link?: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface Certification {
  name: string;
  issuer: string;
}
