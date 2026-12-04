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
}

export interface Project {
  slug: string;
  title: string;
  category: ProjectCategory;
  dates: string;
  location?: string;
  summary: string;
  stack: string[];
  bullets: string[];
  links?: ProjectLinks;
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
