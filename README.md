# Retro PC — Zhangir Meirbek's Portfolio

An interactive 3D portfolio built around a single retro PC floating in a black cinematic void.
See `CLAUDE.md` for the full concept, design system, and content spec, and `PROMPTS.md` for the
phased build plan.

![The landing view: a floating beige retro PC between the dot-matrix wordmarks "MEIRBEK ZHANGIR"
and "PERSONAL WEBSITE", with the "Power on" / "Open it up" choice panels on either edge.](docs/media/hero-landing.png)

**Live at <https://zhangir-portfolio.vercel.app>.**

## Feature tour

The whole site is one 3D PC, with two paths out of its idle pose (CLAUDE.md §1 has the full
beat-by-beat spec):

- **Power on** — the CRT degausses and warms up, then a continuous camera dolly carries the view
  into a terminal rendered onto the curved screen glass itself (not a DOM overlay) under a CRT
  shader. Boots through a fake BIOS/login/`neofetch`, then a real command engine: `help`, `ls`/
  `cd`/`cat`/`open <project>`, `theme <name>` (6 themes), easter eggs (`matrix`, `snake`,
  `sudo hire-me`, `konami`, …), and `startx` for **ZhangirOS 98** — an original Win98-style desktop
  (98.css) with a project browser, a live GitHub feed, an embedded résumé, and 4 original mini-
  games (Chess, Minesweeper, a maze game, a fixed shooter).
- **Open it up** — thumbscrews spin out, the side panel swings open on a real hinge, and the
  camera pushes into the case. Every internal part sits in its real assembled ATX position
  (nothing explodes apart); hovering a part shows a terminal-style callout, clicking opens a
  project panel with a per-part micro-demo. Six parts map to six projects — see CLAUDE.md §3's
  table.
- **Recruiter escape hatch** — "Skip → plain résumé" is always visible, in every mode, and goes to
  a fast, accessible `/resume` page with the same content as flat HTML.
- **Lite mode** — kicks in automatically when WebGL is unavailable, `prefers-reduced-motion` is
  set, or the device is a small/low-power touch screen: the same terminal and the same project
  panels, as a plain DOM experience with static renders standing in for the 3D interior. Never a
  blank page. "Try 3D anyway" opts back in.

## Stack

Vite + React + TypeScript, `three` / `@react-three/fiber` / `@react-three/drei` for the 3D scene,
GSAP for sequenced animations, zustand for app state, react-router for `/` and `/resume`.

## Architecture

- **`src/scene/`** — the 3D PC. `Scene.tsx` owns the `<Canvas>`, lighting, and the
  `frameloop="demand"` idle/perf logic; `pc/` holds the tower/CRT/keyboard/mouse and their
  open-case hinge/thumbscrew/door animations; `parts/` holds the six clickable interior
  components, each its own named mesh group.
- **State machine (`src/state/store.ts`)** — a single zustand store drives every mode
  (`idle → facing → poweringOn/opening → terminal/desktop or open/focus`, and back). Transitions
  are GSAP timelines (`scene/pc/timelines/`), read by `modeTransforms.ts`'s tweened scalars
  (facing/power/caseOpen/focus) — components never set `mode` directly, only call store actions.
  `prefers-reduced-motion` collapses every tween to its end state instantly instead of skipping
  animation ad hoc per-component.
- **Terminal (`src/terminal/`)** — a real command engine (`terminalStore.ts` + `commands/*.ts`,
  one `Record<string, CommandHandler>` registry) rendered three ways from one source: a canvas
  texture composited through a CRT shader onto the 3D screen mesh, a full DOM fallback
  (`PlainTextTerminal.tsx`) for "plain text mode" and Lite mode, and reused as-is inside the
  desktop's own Terminal app. All three read the same `Line[]`/`Span[]` rich-text model
  (`line.ts`) so colour (themes, `neofetch`'s ASCII logo, `matrix`/`snake`) renders identically
  everywhere.
- **Desktop (`src/desktop/`)** — ZhangirOS 98, a full DOM window manager (`desktopStore.ts`)
  layered on top of the CRT view once `startx` runs; a deliberate exception to "every mode drives
  a 3D state" (CLAUDE.md §4), since a draggable-window desktop with games doesn't map onto the
  canvas-texture terminal's own UV-raycast hit-testing.
- **Lite mode (`src/fallback/Lite.tsx`)** — reuses the same terminal and project-panel components
  by driving their zustand stores directly, rather than duplicating their content.
- **Content (`src/data/*.ts`)** — the single source every mode and `/resume` read from; nothing is
  hard-coded in components.

## Getting started

```sh
npm install
npm run dev
```

Opens the dev server (default `http://localhost:5173`).

## Testing

```sh
npm run test       # vitest — unit tests (terminal command logic, Lite-mode detection, …)
npm run test:e2e   # playwright — cross-browser smoke suite + the main interaction flows
```

`e2e/smoke.spec.ts` checks the landing and `/resume` load cleanly (no console errors) at
390×844/768×1024/1440×900/2560×1440 across Chromium, Firefox, and WebKit. `e2e/flows.spec.ts` is
a deeper, Chromium-only pass over the actual interaction flows: power-on → terminal → `startx` →
open an app → shut down; open the case → Tab/Enter through every part → close it back up; deep
links and browser back/forward. Both run against a built-and-previewed copy of the site
(`playwright.config.ts`'s `webServer`), not the dev server.

## Scripts

| Script                 | Does                                                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`          | Start the Vite dev server                                                                                                            |
| `npm run build`        | Type-check (`tsc -b`) and build for production                                                                                       |
| `npm run preview`      | Preview the production build locally                                                                                                 |
| `npm run test`         | Run the vitest unit suite                                                                                                            |
| `npm run test:e2e`     | Run the Playwright smoke + flow suites                                                                                               |
| `npm run lint`         | Lint with ESLint                                                                                                                     |
| `npm run lint:fix`     | Lint and auto-fix                                                                                                                    |
| `npm run format`       | Format the repo with Prettier                                                                                                        |
| `npm run format:check` | Check formatting without writing                                                                                                     |
| `npm run typecheck`    | Type-check only, no build output                                                                                                     |
| `npm run logo`         | Regenerate `neofetch`'s ASCII logo from a photo                                                                                      |
| `npm run render-parts` | Regenerate the 6 Lite-mode part renders                                                                                              |
| `npm run og-image`     | Regenerate `public/og.png`                                                                                                           |
| `npm run audit-tells`  | Capture CSS-inlined HTML snapshots of `/`, `/resume`, and a 404 route for a static "AI design tells" linter (e.g. `ai-design-tells`) |

All scripts are plain Node/npm invocations and run the same on Windows, macOS, and Linux.

## Deploy

Live at **<https://zhangir-portfolio.vercel.app>**, deployed on [Vercel](https://vercel.com) from
`Jango1324/PersonalPortfolioWebsite`. Pushing to `main` triggers a production deploy; other
branches get preview deploys. Build command `npm run build`, output directory `dist`.

The production origin is defined once, in `src/app/site.ts` (`SITE_URL`), and used to build
canonical/`og:url` tags at runtime. `public/robots.txt` and `public/sitemap.xml` can't import that
constant — they're static files Vite serves as-is — so if the domain ever changes, update it in
all three places.

[Vercel Web Analytics](https://vercel.com/docs/analytics) is enabled (`@vercel/analytics`),
mounted only when the visitor hasn't set Do Not Track and the page isn't on a local host
(`src/app/App.tsx`) — it needs no separate dashboard setup beyond having analytics turned on for
the Vercel project.

## Content checklist

Real media now backs UniToMBench, JPod, Vision-Assisted Pedestrian Detection, and the Bell 407
CAD project — stills converted to webp (`scripts/process-project-media.mjs`, ≤300 KB each,
originals kept out of the build under `assets-src/projects/<slug>/`), demo videos as a
click-to-play facade (`MediaCarousel.tsx`'s `video-embed` media type: a local webp thumbnail +
play button, swapping to a `youtube-nocookie.com`/Google Drive `/preview` iframe only once
clicked, with an "open in new tab" fallback) rather than re-hosted video files. The Graphics card
micro-demo (`GraphicsDemo.tsx`) draws its animated bounding box/traffic-signal overlay over the
pedestrian-detection project's own saved YouTube thumbnail now too, rather than a placeholder.
Mentoria Hub, the Banking Recommender, and UAE National Robotics Team have no `media` field at
all — rather than show a placeholder, the panel's media area doesn't render for them
(`MediaCarousel` returns `null` on empty/missing media).

Still outstanding:

- [ ] UniToMBench `links.github` — no public repo link recorded yet (`demo`/`paper`/`pdf` are set)
- [ ] Mentoria Hub, Banking Recommender — no media yet (screenshots/demo would go in
      `public/projects/mentoria-hub/`, `public/projects/banking-recommender/`, matching the
      pipeline above)
- [ ] UAE National Robotics Team — no media yet (team/robot photos would go in
      `public/projects/uae-robotics/`)
- [ ] `public/projects/bell-407-cad/engine.glb` — optional: a real engine model for the CPU
      cooler micro-demo's wireframe (`CoolerDemo.tsx`/`EngineViewer.tsx`); until this lands it
      falls back to a procedural placeholder turbine, which is a perfectly fine permanent state
      if a real model never gets exported (checked for with a HEAD request before ever pointing
      the GLTF loader at it, so a missing file is silent — zero console errors either way)

Every image/video needs a credits entry in `src/data/credits.ts` only if it isn't original —
anything Zhangir shot/recorded himself doesn't need one (CLAUDE.md §3/§8). Everything added this
pass is Zhangir's own photos/renders/recordings/paper, so none of it needed an entry.

## Credits

Only CC0 and CC-BY 3.0/4.0 assets are allowed anywhere in this project (CLAUDE.md §3/§8) — see
`src/data/credits.ts` for the structured, single-source list (also surfaced on `/resume` and,
from Phase 4, the terminal's `credits` command):

| Asset                  | Author     | Source                                                                     | Licence | Changes                                                                                                            |
| ---------------------- | ---------- | -------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------ |
| Dikhololo Night (HDRI) | Poly Haven | [polyhaven.com/a/dikhololo_night](https://polyhaven.com/a/dikhololo_night) | CC0     | Used unmodified, at low intensity, as the scene's ambient reflection environment (`<Environment preset="night">`). |

Everything else — the retro PC tower, CRT, keyboard, and mouse — is hand-authored procedurally
from three.js primitives. That wasn't the default; it's the result of two rounds of
licence-filtered searching that came up short:

**Round 1 — Poly Haven** (checked Electronics & Appliances, Office & Stationery, and Tools &
Equipment categories directly via Poly Haven's API):

- **CRT monitor** — two CC0 CRT _television_ models exist (`Television_01`, `television_02`), but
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
above were disqualified on _proportions and detailing_, not triangle count, so a bigger budget
doesn't change that verdict; the keyboard/mouse search already came up empty on Sketchfab and
Kenney; and the tower stays procedural regardless, by CLAUDE.md §3's explicit rule. The
oscilloscope and bench PSU candidates from Round 2 are moot — those were room/workbench props,
and the room is gone in this phase.

If a future pass finds something that actually clears the separable-mesh bar, swap it in per
CLAUDE.md §3's licensing/compression rules. Until then, every part listed above stays procedural.
