import type { Project } from './types';

export const projects: Project[] = [
  // --- Developer side (terminal) ---
  {
    slug: 'unitombench',
    title: 'UniToMBench',
    category: 'software',
    dates: 'Nov 2024 – Sep 2025',
    summary:
      'Co-author on an LLM theory-of-mind benchmarking paper. Built a Python pipeline testing 1,000+ cases across frontier and open-source models.',
    stack: ['Python', 'Hugging Face'],
    bullets: [
      'Co-author, LLM research — Python benchmarking pipeline across 1,000+ theory-of-mind test cases, +40% evaluation coverage',
      'Debugged eval logic and analyzed failure modes across frontier and open-source LLMs (Hugging Face)',
    ],
    links: { demo: 'https://arxiv.org/abs/2506.09450' },
    research: true,
  },
  {
    slug: 'mentoria-hub',
    title: 'Mentoria Hub',
    category: 'software',
    dates: 'June 2026',
    location: 'Hackathon',
    summary:
      'Full-stack learning platform with a PostgreSQL-backed knowledge graph rendered as an interactive SVG front end.',
    stack: ['Next.js 15', 'PostgreSQL', 'Vercel'],
    bullets: [
      'Full-stack learning platform, Next.js 15 + PostgreSQL + Vercel; 3 core features',
      'PostgreSQL-backed knowledge graph with interactive SVG front end',
    ],
  },
  {
    slug: 'banking-recommender',
    title: 'Personalized Banking Recommender',
    category: 'software',
    dates: 'May 2025',
    location: 'Hackathon',
    summary:
      'AI/data engineering team lead. Modular Python pipeline that scores and ranks banking products into explainable Top-4 recommendations.',
    stack: ['Python', 'KMeans', 'UMAP', 'LM Studio'],
    bullets: [
      'AI/Data Engineer, team lead — modular Python pipeline: CSV ingestion → feature engineering → scoring → ranking → Top-4 product recommendations',
      'Explainable rule-based scoring; KMeans/UMAP customer archetypes',
      'Local LLM (LM Studio) push notifications with deterministic fallback',
    ],
  },

  // --- Engineering side (teardown) ---
  {
    slug: 'jpod',
    title: 'JPod',
    category: 'hardware',
    dates: 'June – Aug 2026',
    summary:
      'ESP32 portable music player with a custom embedded UI, rotary encoder input, and microSD audio.',
    stack: ['ESP32', 'C++', 'SPI', 'ST7789 TFT'],
    bullets: [
      'ESP32 + 2.4" ST7789 TFT (SPI), rotary encoder, microSD audio, custom 3.5 mm output circuit',
      'Embedded UI: progress, metadata, shuffle, volume, visualizer, 6 themes',
      'Debounced click/double-click/long-press + quadrature encoder handling in C++',
      'Debugged shared power rails, UART, FAT32 ordering, encoder noise, audio routing',
      'Roadmap: direct SD playback, Bluetooth A2DP, album art',
    ],
    links: { github: 'https://github.com/Jango1324' },
    componentMesh: 'soundCard',
    idleDetail: 'speaker cone pulses subtly',
  },
  {
    slug: 'pedestrian-detection',
    title: 'Vision-Assisted Pedestrian Detection',
    category: 'hardware',
    dates: 'Sep – Nov 2026',
    location: 'UBC APSC 169',
    summary:
      'Raspberry Pi 4 vision system that senses pedestrians, decides on right-of-way, and actuates a servo camera and simulated traffic signal.',
    stack: ['Raspberry Pi 4', 'Python', 'OpenCV', 'MobileNet-SSD'],
    bullets: [
      'Raspberry Pi 4, Python, OpenCV, Pi Camera, MobileNet-SSD',
      'Waiting-zone + dwell-time filtering to cut false activations',
      'GPIO servo camera repositioning; simulated traffic logic (vehicle RED / pedestrian WALK)',
      'End-to-end sense → decide → actuate pipeline',
    ],
    componentMesh: 'gpu',
    idleDetail: 'traces + die catch the interior light',
  },
  {
    slug: 'bell-407-cad',
    title: 'Bell 407 Helicopter CAD',
    category: 'hardware',
    dates: 'Feb – Apr 2026',
    location: 'UBC APSC 171',
    summary:
      'Detailed engine assembly in SolidWorks, integrated into the team’s full helicopter assembly.',
    stack: ['SolidWorks'],
    bullets: [
      'Detailed engine assembly in SolidWorks from BCIT reference material',
      'Integrated into team’s full helicopter assembly',
      'Ran team meetings and design docs',
    ],
    componentMesh: 'heatsinkFan',
    idleDetail: 'fan spins; speeds up on hover',
  },
  {
    slug: 'uae-robotics',
    title: 'UAE National Robotics Team',
    category: 'hardware',
    dates: 'Sep 2023 – Aug 2024',
    location: 'FIRST Global Challenge, Singapore',
    summary: 'Engineering Lead & Captain of a 6-person team that placed 17th of 191 countries.',
    stack: ['Mechanical design', 'Electrical integration', 'Systems integration'],
    bullets: [
      'Led 6-person team; 17th of 191 countries',
      'Designed/built chassis and intake',
      'Integrated mechanical, electrical, software subsystems',
    ],
    componentMesh: 'motherboard',
    idleDetail: 'traces glow on hover',
  },
];
