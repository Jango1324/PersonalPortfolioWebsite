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

/** Hardware projects map onto one named mesh group inside the 3D PC teardown (CLAUDE.md §3). */
export type PartId = 'soundCard' | 'webcam' | 'heatsinkFan' | 'motherboard' | 'psu' | 'ram';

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
