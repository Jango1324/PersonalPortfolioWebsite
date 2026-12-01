import type { SkillGroup, Certification } from './types';

export const skillGroups: SkillGroup[] = [
  {
    label: 'Languages',
    items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'SQL', 'C++'],
  },
  {
    label: 'Frameworks & ML',
    items: ['React', 'Next.js', 'FastAPI', 'Flask', 'PyTorch', 'scikit-learn'],
  },
  {
    label: 'Data & infra',
    items: ['PostgreSQL', 'Prisma', 'Supabase', 'Git', 'Vercel', 'Linux'],
  },
  {
    label: 'Hardware & tools',
    items: [
      'ESP32',
      'Arduino',
      'SPI',
      'UART',
      'GPIO',
      'KiCad',
      'SolidWorks',
      'Soldering',
      'MATLAB',
      'R',
      '3D printing',
    ],
  },
];

export const certifications: Certification[] = [
  { name: 'Machine Learning Specialization', issuer: 'DeepLearning.AI & Stanford Online' },
  { name: 'AWS Solutions Architecture Job Simulation', issuer: 'Forage' },
];
