import type { Project } from './types';

export const projects: Project[] = [
  // --- Developer side (terminal) ---
  {
    slug: 'unitombench',
    title: 'UniToMBench',
    category: 'software',
    role: 'Co-author, LLM Research',
    dates: 'Nov 2024 – Sep 2025',
    summary:
      'Co-author on an LLM theory-of-mind benchmarking paper. Built a Python pipeline testing 1,000+ cases across frontier and open-source models.',
    stack: ['Python', 'Hugging Face'],
    bullets: [
      'Co-author, LLM research — Python benchmarking pipeline across 1,000+ theory-of-mind test cases, +40% evaluation coverage',
      'Debugged eval logic and analyzed failure modes across frontier and open-source LLMs (Hugging Face)',
    ],
    links: {
      demo: 'https://arxiv.org/abs/2506.09450',
      paper: 'https://arxiv.org/abs/2506.09450',
      pdf: '/projects/unitombench/paper.pdf',
    },
    media: [
      {
        type: 'image',
        src: '/projects/unitombench/paper-preview.webp',
        alt: 'UniToMBench paper, page 1',
      },
    ],
    research: true,
  },
  {
    slug: 'mentoria-hub',
    title: 'Mentoria Hub',
    category: 'software',
    role: 'Full-Stack Developer',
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
    role: 'AI/Data Engineer, Team Lead',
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
    role: 'Embedded Firmware & Hardware Designer',
    dates: 'June – Aug 2026',
    summary:
      'ESP32 portable music player with a custom embedded UI, rotary encoder input, and microSD audio.',
    stack: ['C++', 'Arduino/ESP-IDF', 'FAT32'],
    hardwareSkills: [
      'ESP32',
      'SPI',
      'ST7789 TFT',
      'Rotary encoder',
      'microSD',
      'Audio circuit design',
    ],
    bullets: [
      'ESP32 + 2.4" ST7789 TFT (SPI), rotary encoder, microSD audio, custom 3.5 mm output circuit',
      'Embedded UI: progress, metadata, shuffle, volume, visualizer, 6 themes',
      'Debounced click/double-click/long-press + quadrature encoder handling in C++',
      'Debugged shared power rails, UART, FAT32 ordering, encoder noise, audio routing',
      'Roadmap: direct SD playback, Bluetooth A2DP, album art',
    ],
    links: {
      github: 'https://github.com/Jango1324',
      demo: 'https://drive.google.com/file/d/1JkZfaLNroZkaNt3VqADHWRDShWT7l97q/view',
    },
    media: [
      {
        type: 'image',
        src: '/projects/jpod/device-01.webp',
        alt: 'JPod ESP32 music player, breadboard prototype',
      },
      {
        type: 'video-embed',
        src: '/projects/jpod/device-01.webp',
        alt: 'JPod UI demo: themes, progress bar, visualizer',
        embedSrc: 'https://drive.google.com/file/d/1JkZfaLNroZkaNt3VqADHWRDShWT7l97q/preview',
        externalUrl: 'https://drive.google.com/file/d/1JkZfaLNroZkaNt3VqADHWRDShWT7l97q/view',
      },
    ],
    componentMesh: 'soundCard',
    idleDetail: 'speaker cone pulses subtly',
  },
  {
    slug: 'pedestrian-detection',
    title: 'Vision-Assisted Pedestrian Detection',
    category: 'hardware',
    role: 'Computer Vision & Embedded Systems',
    dates: 'Sep – Nov 2026',
    location: 'UBC APSC 169',
    summary:
      'Raspberry Pi 4 vision system that senses pedestrians, decides on right-of-way, and actuates a servo camera and simulated traffic signal.',
    stack: ['Python', 'OpenCV', 'MobileNet-SSD'],
    hardwareSkills: ['Raspberry Pi 4', 'Pi Camera', 'GPIO', 'Servo control'],
    bullets: [
      'Raspberry Pi 4, Python, OpenCV, Pi Camera, MobileNet-SSD',
      'Waiting-zone + dwell-time filtering to cut false activations',
      'GPIO servo camera repositioning; simulated traffic logic (vehicle RED / pedestrian WALK)',
      'Runs as a single script on the Pi, from camera frame to servo and signal response.',
    ],
    media: [
      {
        type: 'image',
        src: '/projects/pedestrian-detection/setup-01.webp',
        alt: 'Pi 4 + camera test rig',
      },
      {
        type: 'video-embed',
        src: '/projects/pedestrian-detection/demo-thumb.webp',
        alt: 'Pedestrian detection demo footage',
        embedSrc: 'https://www.youtube-nocookie.com/embed/s8YpbszbvGQ',
        externalUrl: 'https://youtu.be/s8YpbszbvGQ',
      },
    ],
    componentMesh: 'gpu',
    idleDetail: 'traces + die catch the interior light',
  },
  {
    slug: 'bell-407-cad',
    title: 'Bell 407 Helicopter CAD',
    category: 'hardware',
    role: 'CAD Design Lead',
    dates: 'Feb – Apr 2026',
    location: 'UBC APSC 171',
    summary:
      'Detailed engine assembly in SolidWorks, integrated into the team’s full helicopter assembly.',
    stack: ['SolidWorks'],
    hardwareSkills: ['CAD assembly modelling', 'GD&T', 'Mechanical design', 'Team design docs'],
    bullets: [
      'Detailed engine assembly in SolidWorks from BCIT reference material',
      'Integrated into team’s full helicopter assembly',
      'Ran team meetings and design docs',
    ],
    media: [
      {
        type: 'image',
        src: '/projects/bell-407-cad/render-01.webp',
        alt: 'Bell 407 engine assembly render',
      },
      {
        type: 'image',
        src: '/projects/bell-407-cad/render-02.webp',
        alt: 'Bell 407 rotor hub detail render',
      },
      {
        type: 'video-embed',
        src: '/projects/bell-407-cad/demo-thumb.webp',
        alt: 'Bell 407 engine assembly walkthrough video',
        embedSrc: 'https://www.youtube-nocookie.com/embed/9KuMBIv1l1E',
        externalUrl: 'https://youtu.be/9KuMBIv1l1E',
      },
    ],
    componentMesh: 'heatsinkFan',
    idleDetail: 'fan spins; speeds up on hover',
  },
  {
    slug: 'uae-robotics',
    title: 'UAE National Robotics Team',
    category: 'hardware',
    role: 'Engineering Lead & Captain',
    dates: 'Sep 2023 – Aug 2024',
    location: 'FIRST Global Challenge, Singapore',
    summary: 'Engineering Lead & Captain of a 6-person team that placed 17th of 191 countries.',
    stack: ['Systems integration', 'Project leadership'],
    hardwareSkills: ['Chassis design', 'Intake mechanism', 'Electrical integration'],
    bullets: [
      'Led 6-person team; 17th of 191 countries',
      'Designed/built chassis and intake',
      'Integrated mechanical, electrical, software subsystems',
    ],
    componentMesh: 'motherboard',
    idleDetail: 'traces glow on hover',
  },
];
