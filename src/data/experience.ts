import type { Experience } from './types';

export const experience: Experience[] = [
  {
    company: 'ImmunoLab',
    role: 'Full Stack Developer',
    location: 'Remote, Victoria BC',
    dates: 'Dec 2025 – Present',
    bullets: [
      'Production medical web platform (allergoexpressmed.com): Next.js, PostgreSQL (NeonDB), Prisma',
      'Responsive React/TypeScript UI wired to backend APIs and DB',
      'Auth, RBAC, email verification via Resend',
    ],
    stack: ['Next.js', 'PostgreSQL', 'NeonDB', 'Prisma', 'React', 'TypeScript', 'Resend'],
    link: 'https://allergoexpressmed.com',
  },
];
