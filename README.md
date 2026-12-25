# Retro PC — Zhangir Meirbek's Portfolio

An interactive 3D portfolio built around a single retro PC floating in a black cinematic void.
See `CLAUDE.md` for the full concept, design system, and content spec, and `PROMPTS.md` for the
phased build plan.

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

## Content checklist

Phase 6b built out the shared project panel (`src/panels/ProjectDetail.tsx`, used by both the
open-case `focus` view and the desktop's My Projects window) and each hardware part's micro-demo
against real data shapes, but the actual media files don't exist yet — every `media` entry in
`src/data/projects.ts` points at a path under `public/projects/<slug>/` that 404s today, so the
panel's `MediaCarousel` falls through to its "media coming soon" placeholder for all of them. The
list below is every file (and the couple of outstanding links) still needed, grouped by project —
drop a file in at the path shown and it starts rendering with no further code changes.

- [ ] `public/projects/unitombench/figure-01.png` — a pipeline/results figure for the paper
- [ ] `public/projects/mentoria-hub/screenshot-01.png` — knowledge-graph UI screenshot
- [ ] `public/projects/mentoria-hub/demo.mp4` — short muted walkthrough
- [ ] `public/projects/banking-recommender/dashboard-01.png` — recommender dashboard screenshot
- [ ] `public/projects/jpod/device-01.jpg` — JPod, front view
- [ ] `public/projects/jpod/device-02.jpg` — JPod, internals/wiring
- [ ] `public/projects/jpod/demo.mp4` — UI demo: themes, progress bar, visualizer
- [ ] `public/projects/pedestrian-detection/demo.mp4` — detection + traffic-signal demo footage
      (also used directly by the Graphics card micro-demo, `GraphicsDemo.tsx`)
- [ ] `public/projects/pedestrian-detection/setup-01.jpg` — Pi 4 + camera test rig
- [ ] `public/projects/bell-407-cad/render-01.png` — engine assembly render, front
- [ ] `public/projects/bell-407-cad/render-02.png` — engine assembly render, exploded
- [ ] `public/projects/bell-407-cad/engine.glb` — optional: a real engine model for the CPU
      cooler micro-demo's wireframe (`CoolerDemo.tsx`/`EngineViewer.tsx`); until this lands it
      falls back to a procedural placeholder turbine, which is a perfectly fine permanent state
      if a real model never gets exported
- [ ] `public/projects/uae-robotics/team-01.jpg` — team at FIRST Global, Singapore (also used
      directly by the Motherboard micro-demo, `MotherboardDemo.tsx`)
- [ ] `public/projects/uae-robotics/robot-01.jpg` — team robot chassis and intake
- [ ] UniToMBench `links.github` — no public repo link recorded yet (paper/demo link already set)
- [ ] JPod `links.demo`/`links.live` — no recorded demo/deployed link yet (only GitHub is set)

Every image/video needs a credits entry in `src/data/credits.ts` only if it isn't original —
anything Zhangir shot/recorded himself doesn't need one (CLAUDE.md §3/§8).

## Credits

Only CC0 and CC-BY 3.0/4.0 assets are allowed anywhere in this project (CLAUDE.md §3/§8) — see
`src/data/credits.ts` for the structured, single-source list (also surfaced on `/resume` and,
from Phase 4, the terminal's `credits` command):

| Asset | Author | Source | Licence | Changes |
| --- | --- | --- | --- | --- |
| Dikhololo Night (HDRI) | Poly Haven | [polyhaven.com/a/dikhololo_night](https://polyhaven.com/a/dikhololo_night) | CC0 | Used unmodified, at low intensity, as the scene's ambient reflection environment (`<Environment preset="night">`). |

Everything else — the retro PC tower, CRT, keyboard, and mouse — is hand-authored procedurally
from three.js primitives. That wasn't the default; it's the result of two rounds of
licence-filtered searching that came up short:

**Round 1 — Poly Haven** (checked Electronics & Appliances, Office & Stationery, and Tools &
Equipment categories directly via Poly Haven's API):
- **CRT monitor** — two CC0 CRT *television* models exist (`Television_01`, `television_02`), but
  neither matches a 15" PC monitor's proportions or detailing (no VGA cable/stand, TV-specific
  knobs/grille).
- **Tower, keyboard** — nothing found.

**Round 2 — Sketchfab (CC0/CC-BY filtered) and Kenney.nl**:
- **Tower** — one standalone CC-BY match exists ("Old Computer Tower-01"), but its page couldn't
  be rendered to verify mesh topology, and CLAUDE.md §3 requires the side panel, thumbscrews,
  power button, LEDs and internals to come in as separate named meshes for Phase 6 to animate — a
  hard requirement I couldn't verify sight-unseen, so the brief's own fallback applies: keep the
  procedural tower and upgrade its quality instead.
- **Keyboard, ball mouse** — nothing suitable found standalone.
- **Kenney.nl** — no computer-related assets in its catalogue at all.
- A bundled CC-BY "Retro Low-Poly Computer Setup" covers all four peripherals at once, but as a
  single low-poly stylized mesh it almost certainly can't be split into the separately-animatable
  parts the tower needs, for the same reason as the standalone tower above.

**Phase 2c ("floating PC in a void")** loosened the hero's triangle budget considerably
(~200k tris, now that there's no room competing for it) and re-opened the question of whether a
CC0/CC-BY CRT/keyboard/mouse model was worth another look. It wasn't re-run: the CRT televisions
above were disqualified on *proportions and detailing*, not triangle count, so a bigger budget
doesn't change that verdict; the keyboard/mouse search already came up empty on Sketchfab and
Kenney; and the tower stays procedural regardless, by CLAUDE.md §3's explicit rule. The
oscilloscope and bench PSU candidates from Round 2 are moot — those were room/workbench props,
and the room is gone in this phase.

If a future pass finds something that actually clears the separable-mesh bar, swap it in per
CLAUDE.md §3's licensing/compression rules. Until then, every part listed above stays procedural.
