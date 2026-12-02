# Retro PC — Zhangir Meirbek's Portfolio

An interactive, 3D "retro PC on a workbench" portfolio. See `CLAUDE.md` for the full concept,
design system, and content spec, and `PROMPTS.md` for the phased build plan.

## Stack

Vite + React + TypeScript, `three` / `@react-three/fiber` / `@react-three/drei` for the 3D scene,
GSAP for sequenced animations, zustand for app state, react-router for `/` and `/resume`.

## Getting started

```sh
npm install
npm run dev
```

Opens the dev server (default `http://localhost:5173`).

## Scripts

| Script                 | Does                                           |
| ---------------------- | ---------------------------------------------- |
| `npm run dev`          | Start the Vite dev server                      |
| `npm run build`        | Type-check (`tsc -b`) and build for production |
| `npm run preview`      | Preview the production build locally           |
| `npm run lint`         | Lint with ESLint                               |
| `npm run lint:fix`     | Lint and auto-fix                              |
| `npm run format`       | Format the repo with Prettier                  |
| `npm run format:check` | Check formatting without writing               |
| `npm run typecheck`    | Type-check only, no build output               |

All scripts are plain Node/npm invocations and run the same on Windows, macOS, and Linux.

## Deploy

Live at **<https://zhangir-portfolio.vercel.app>**, deployed on [Vercel](https://vercel.com) from
`Jango1324/PersonalPortfolioWebsite`. Pushing to `main` triggers a production deploy; other
branches get preview deploys. Build command `npm run build`, output directory `dist`.

The production origin is defined once, in `src/app/site.ts` (`SITE_URL`), and used to build
canonical/`og:url` tags at runtime. `public/robots.txt` and `public/sitemap.xml` can't import that
constant — they're static files Vite serves as-is — so if the domain ever changes, update it in
all three places.

## Credits

Every 3D asset in `src/scene/` is built procedurally from primitives — no GLB imports ship in
this build. CLAUDE.md §3 allows CC0 models (Poly Haven, Kenney, Quaternius, Sketchfab) for a
handful of complex instruments, so these were checked before building procedurally:

- **CRT monitor** — Poly Haven has two CC0 CRT *television* models (`Television_01`,
  `television_02`), but neither matches a 15" PC monitor's proportions or detailing (no VGA
  cable/stand, TV-specific knobs); built procedurally instead.
- **Retro PC tower, oscilloscope, bench PSU, beige keyboard** — no suitable CC0 match found on
  Poly Haven (checked the Electronics & Appliances, Office & Stationery, and Tools & Equipment
  categories directly via their API). Built procedurally instead.

If a better match turns up later, swap it in per the licensing/compression rules in CLAUDE.md §3 —
the side panel, thumbscrews, power button, LEDs and internals still need to come in as separate
named meshes for Phase 6 to animate.
