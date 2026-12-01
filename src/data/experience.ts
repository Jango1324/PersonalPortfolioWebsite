import type { Experience } from './types';

export const experience: Experience[] = [
  {
    company: 'ImmunoLab',
    role: 'Full Stack Developer',
    location: 'Remote, Victoria BC',
    // TODO: confirm exact dates with Zhangir — résumés disagree (CLAUDE.md §7).
    dates: 'TODO: confirm dates — résumés disagree',
    bullets: [
      'Production medical web platform (allergoexpressmed.com): Next.js, PostgreSQL (NeonDB), Prisma',
      'Responsive React/TypeScript UI wired to backend APIs and DB',
      'Auth, RBAC, email verification via Resend',
    ],
    stack: ['Next.js', 'PostgreSQL', 'NeonDB', 'Prisma', 'React', 'TypeScript', 'Resend'],
    link: 'https://allergoexpressmed.com',
  },
];
