# CLAUDE.md — "Retro PC" Portfolio (Zhangir Meirbek)

This file is the source of truth for this project. Read it fully before every task.
If a request conflicts with this file, ask before deviating.

## 1. Concept

The whole site is a single **late-90s beige PC setup** — mid-tower case, 15" CRT monitor, beige
keyboard, ball mouse — sitting on a desk in a dim room, rendered in real 3D. It represents
Zhangir as both a **developer** and an **electrical engineer**. The visitor chooses how to explore:

| Action on landing | Path | Shows |
|---|---|---|
| **"Power on"** (press the tower's power button) | Developer mode | HDD LED flickers, fan spins up, the CRT warms up (a white dot expands into a full raster), boot/POST sequence plays on the CRT, camera dollies into the CRT, cross-fade to a retro CRT-style **terminal**. An **8-bit portrait** of Zhangir lives in the terminal (`neofetch`). `exit` reverses the whole sequence. |
| **"Open it up"** (click a screwdriver / the thumbscrews) | Engineering mode | Camera orbits to the tower's left side, 2–3 thumbscrews at the back spin out and drop, the side panel slides back and lifts away, revealing internals. **Each component = one hardware/engineering project.** Hover highlights + label, click opens a project panel. |

Visitors can switch modes at any time (terminal command `hardware`, or a "close panel / power off" button).

**Recruiter escape hatch (non-negotiable):** a small always-visible link "Skip → plain résumé" goes to `/resume`, a fast, accessible, SEO-friendly HTML page with all content. Recruiters may spend 10 seconds; the 3D is a bonus, not a gate.

## 2. Stack

- Vite + React 19 + TypeScript (strict) — pinned to 19 because current `@react-three/fiber` (v9) dropped React 18 support
- three, @react-three/fiber, @react-three/drei, @react-three/postprocessing (light use: bloom on screen/LEDs, subtle vignette)
- Animation: GSAP (timelines for multi-step sequences: power-on/CRT warm-up, camera orbit, unscrew). Use `useFrame` only for idle loops (fan spin, LED blink).
- State: zustand (single store, see §4)
- Routing: react-router (`/` experience, `/resume` plain page)
- Styling: CSS modules or plain CSS with variables. No Tailwind needed (fine if already preferred — ask).
- Fonts: VT323 (terminal) + Space Grotesk (UI), self-hosted via @fontsource. See §3.5.
- Deploy: Vercel, from GitHub `Jango1324/<repo>`.
- Package manager: npm.
- Dev OS: Windows. Scripts must be cross-platform (no bash-only scripts in package.json).

## 3. The 3D PC

- **Build it procedurally from primitives** (rounded boxes via drei `RoundedBox`, cylinders, planes) in `src/scene/pc/`. CC0 low-poly GLB models (Poly Haven, Kenney, Quaternius, Sketchfab filtered to CC0) may be used for the tower, CRT, keyboard, oscilloscope or bench PSU where procedural geometry would be disproportionately fiddly — check each licence on its own page, list source URL + licence in the README "Credits" section, Draco/meshopt-compress, keep each file under 400 KB. A GLB tower's side panel, thumbscrews, power button, LEDs and internals must come in as (or be split into) separate named meshes, since they animate in Phase 6 — a monolithic single-mesh tower can't be used even if CC0. Where no suitable CC0 match exists, build that part procedurally instead and say so rather than reaching for a non-CC0 model. Everything else stays procedural, every component its own mesh/group with a name.
- **Scale: 1 scene unit = 1 real metre.** Tower ~0.20 × 0.45 × 0.45 m, CRT ~0.38 m wide, keyboard ~0.46 m wide — every other prop at true size too, so the bench reads as an actual desk, not a diorama. Don't drift from this convention — it's what makes new props slot in at the right size without re-deriving one.
- Look: **late-90s beige desktop setup** — mid-tower case, 15" CRT monitor, beige keyboard, ball mouse. Beige plastic `#D9CFB8` with slight yellowing and subtle generated-noise wear in the roughness map (roughness ~0.6) — never the flat "white clay" look. Black plastic for instrument bezels/cases, brushed metal for screws and knobs, PCB green `#1F6F4A` with gold pads, copper for coils and windings. Use clearcoat or a dim `<Environment>` preset (or a small HDRI) so beige plastic and CRT glass catch real reflections instead of reading flat.
  - **Tower**: beige mid-tower, front bezel with power button + HDD LED (flickers on `poweringOn`) + reset button, 5.25" drive bays (CD-ROM, floppy) visible on the front, vent grille, a removable **side panel** and **2–3 thumbscrews** at the back as separate named meshes (Phase 6 unscrews them). Internals modelled now (not interactive until Phase 6, hidden behind the closed panel): motherboard, PSU, RAM sticks, CPU heatsink + fan, sound card + internal speaker, GPU, HDD, IDE ribbon cables.
  - **CRT monitor**: ~15" beige CRT with a thick bezel, slightly curved dark glass, a brand badge, brightness/contrast knobs, and a **webcam clipped on top** (visible from the start, small idle servo pan) — this is the Pedestrian Detection project's camera, not a separate desk prop.
  - **Keyboard + mouse**: beige keyboard (~0.46 m wide, tall keycaps, the usual function-row + numpad silhouette) and a beige ball mouse, both sitting on the desk in front of the tower/CRT.
  - A badge/stickers nod (e.g. "UBC EE", a pixel lightning bolt, an "ESP32 inside" parody badge) and a sticky note reading "TODO: get co-op" go somewhere on the case — pick a spot that reads at the hero camera angle.
- Scene: **a dense, lived-in electrical engineering bench at night** — layered and busy everywhere *except* a clear halo immediately around the PC, which stays the hero, centre-right of frame, tower + CRT filling roughly 40% of viewport width, keyboard and mouse in front of it. Thick wooden workbench top with a grey ESD mat (subtle grid + a coiled grounding cord) under the PC. Back wall: a full pegboard with tool silhouettes (pliers, wire strippers, flush cutters, screwdrivers, tweezers), a pinned schematic sheet, a pinned ESP32 pinout card, and hanging cable bundles; a shelf above it holds a labelled small-parts drawer organizer ("RES", "CAP", "LED", "M3", "ESP32"), filament spools, a cardboard box, and the 3D-printed turbine + robot wheel/intake (see easter eggs). A weak warm fill keeps the pegboard, schematic and shelf legible in silhouette — never an empty dark fog band across the top of frame. Fog fades only the far edges. Warm 2700K articulated desk lamp (two sprung arms) lighting the PC as the key light, cool blue window rim from back-right, low ambient — nothing important reads pure black.
  - **Instruments** (the stars — each glows/animates, idle only, all disabled under `prefers-reduced-motion`), arranged to the PC's right, fully in frame, never stacked in front of each other: an oscilloscope (dark grey/blue body, real knob rows, BNC inputs with probe cables running to the breadboard, bright phosphor-green animated waveform — sine + square on CH1/CH2 — with a visible graticule and readable "CH1 5V"/"CH2 2V" labels, screen facing the camera tilted at most ~10°) sitting beside or above a bench PSU (~0.25 × 0.13 × 0.30 m, black/grey case, flickering 7-segment-style V/A readouts that don't tint the case), a digital multimeter with an LCD reading and draped leads, and a soldering station (iron in its coil stand, glowing tip, thin smoke wisp, brass tip cleaner) on the bench's back-left.
  - **Easter-egg props** (hoverable, one-line jokes, nod to Zhangir's projects): a JPod prototype breadboard (ESP32 + glowing mini TFT + rotary encoder) front-left, a 3D-printed turbine/engine model and a robot wheel + intake with a UAE flag sticker on the shelf, a dark ceramic mug printed "it works on my machine" (small, kept out of the foreground), and scattered loose parts (resistors, M3 screws, a solder spool, a tape reel, a spudger, cable ties) — instance the repeated small ones, and don't let them clutter the foreground. (The Raspberry Pi's camera is now the CRT-mounted webcam, not a separate desk prop.)
  - Performance budget for this scene: < 250k triangles total, < 150 draw calls (instance screws/resistors/other repeated parts, merge static geometry), textures ≤ 1024 px (KTX2 where available), ≥ 55 fps on a mid laptop at DPR 1.5. `?debug` shows a live draw-call/triangle counter (r3f-perf or similar) alongside the free camera.
- Camera: fixed cinematic rig with gentle mouse parallax on landing (±2° max); `?debug` swaps in free OrbitControls and logs camera position/target so framing can be hand-tuned. Limited OrbitControls (clamped angles, no zoom-through) only in engineering mode.
- Overlay: no bright prop or glow sits directly behind the headline/subtitle — keep the left scrim strong enough that busy scene content never fights with the text for attention.
- Components inside (each a named group with a hitbox):

| Component mesh | Project | Idle detail |
|---|---|---|
| Sound card + internal speaker | **JPod** (ESP32 music player) | speaker cone pulses subtly |
| Webcam clipped on top of the CRT | **Vision-Assisted Pedestrian Detection** (RPi 4) | tiny red LED blinks, small servo pan |
| CPU heatsink + fan | **Bell 407 Helicopter Engine CAD** (SolidWorks) | fan spins; speeds up on hover |
| Motherboard | **UAE National Robotics Team** (FIRST Global) | traces glow on hover |
| PSU (power supply unit) | **About / Education** (UBC Electrical Engineering, what powers me) | charge indicator |
| RAM sticks | **Skills** (hardware + software) | — |

Also modelled, not yet interactive: HDD, CD-ROM, floppy drive, GPU, IDE ribbon cables — set dressing inside the case until a later phase gives them a project too.

Interaction: hover → outline (drei `Outlines` or emissive bump) + floating label (`Html`); click → camera eases toward the part, side panel slides in with project details. Esc / close returns.

## 3.5 Design system (decided — do not change without asking)

**Palette: "Phosphor green".** Define these as CSS variables in `src/app/theme.css` and mirror them in `src/app/theme.ts` for three.js materials.

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#0B0F0C` | page / scene background |
| `--surface` | `#141A16` | panels, cards, terminal background |
| `--text` | `#D6F5E0` | body text |
| `--muted` | `#7FA38C` | secondary text, borders |
| `--accent` | `#39FF88` | buttons, links, hover outlines on 3D parts, cursor, LEDs |
| `--warn` | `#FFB000` | amber highlights, "focus" states, soldering-iron glow |
| `--danger` | `#FF5C5C` | errors, `rm -rf /` jokes |
| PC plastic | `#D9CFB8` / `#C7BB9E` | 3D shell |

- The **default terminal theme is green**. The other 5 `theme` options stay available.
- Text contrast must pass WCAG AA on the résumé page. On that page, use `--accent` for links and accents only, never for body text.

**Typography:**
- **VT323** for the terminal, boot screen, loading screen, 3D labels and the 404 page. Use a large base size (~22px), because VT323 runs small.
- **Space Grotesk** for overlay UI buttons, the project panel and the `/resume` page.
- Self-host both with @fontsource and preload VT323.

**CRT effect: medium.**
- Visible scanlines (~0.15 opacity), phosphor text glow, slight barrel curvature and vignette.
- Flicker only during boot and transitions, never while the user is reading.
- Turn it all off with `prefers-reduced-motion` or the `crt off` command.

**Tone: FULL FUN** (but the `/resume` page stays strictly professional). Lean into jokes and secrets:
- More terminal easter eggs: `sudo hire-me`, `rm -rf /`, `coffee`, `ls -a` (reveals hidden `.secrets`), `cowsay`, `matrix` (rain effect), `fortune` (EE/dev jokes), `snake` (playable mini-game in the terminal), `konami` (Konami code anywhere unlocks a "turbo" mode where the fan spins like a jet engine), `ping recruiter`, `uptime`, `whois zhangir`, `make coffee`, `git blame` (blames the intern).
- Hoverable workbench props with one-liners. Example: the multimeter says "reads 0Ω of stress".
- Funny but readable loading-screen lines ("Reticulating splines… calibrating trackpoint… desoldering bugs…").
- A 404 page styled as a kernel panic.
- Jokes must never block navigation or hide content. Everything important is reachable in ≤ 2 clicks.

**Sound:**
- SFX only: boot chime, HDD seek clicks, fan whirr, screw pings, panel clunk, keyboard clicks while typing in the terminal.
- **Off by default**, with a speaker toggle in the corner. Remember the choice in localStorage, wrapped in try/catch.
- Keep each file < 100 KB, preferably synthesized with WebAudio where possible.

## 4. State machine (zustand, `src/state/store.ts`)

```
mode: 'loading' | 'idle' | 'poweringOn' | 'booting' | 'terminal'
    | 'orbiting' | 'unscrewing' | 'teardown' | 'focus'
focusedPart: PartId | null
soundOn: boolean   // default false
```
`orbiting` replaces the old laptop-flip step: the camera moves to the tower's left side instead
of the whole object flipping over. Transitions are only triggered through store actions
(`powerOn()`, `openUp()`, `focusPart(id)`, `back()`, `reset()`), and each action plays/reverses
its GSAP timeline. Never drive mode from inside components ad hoc. Ignore input while a
transition is running.

## 5. Developer mode — the terminal

- After boot, camera dollies into the screen, then **cross-fade to a full-viewport DOM terminal** (crisp text, selectable, accessible, works on mobile). Keep a faint CRT effect: scanlines, slight curvature/vignette, phosphor glow (CSS only). Respect `prefers-reduced-motion` (no flicker).
- Boot sequence (on the 3D screen, ~3s, skippable with any key): fake BIOS POST → "ZHANGIR-OS v1.0" → memory check counting up → `login: guest`.
- Custom terminal component (not xterm.js) in `src/terminal/`. Features: command history (↑/↓), Tab autocomplete, `Ctrl+L` clear, clickable command suggestions, typed-out output for first message only.
- Commands (all content comes from `src/data/`):
  - `help` — list commands
  - `whoami` — one-paragraph bio
  - `neofetch` — **8-bit portrait** on the left, system-info-style facts on the right (OS: ZhangirOS, Uptime: since 2006…, Location: Kelowna BC, Degree: BASc EE @ UBC '29, Languages, Shell: zsh…). Make this the default first screen after login.
  - `ls` / `ls projects` — list software projects
  - `open <project>` or `cat <project>` — detailed view (role, dates, stack, bullets, links)
  - `experience`, `research`, `skills`, `education`
  - `resume` — download PDF (`/public/Zhangir_Meirbek_Resume.pdf`)
  - `contact`, `github`, `linkedin` — print + open links
  - `theme <name>` — switch among 6 terminal colour themes (nod to JPod's 6 themes): green, amber, ice, synthwave, matrix, paper
  - `hardware` — exit to engineering mode (CRT powers off, camera orbits to the tower's side)
  - `exit` / `shutdown` — power off, back to the idle PC
  - Easter eggs: see §3.5 (full-fun list), plus `crt on|off`
  - Unknown command → `command not found: x. Type 'help'.`

## 6. 8-bit portrait

- Source photo: `assets-src/me.png` (or `.jpg` — the script accepts either, preferring `.png` if both exist; user provides; front-facing, plain background).
- `scripts/pixelate.mjs` (Node + sharp): crop to face square → resize to 48×48 (configurable) with nearest neighbour → quantize to a 16-colour palette → write `public/avatar/me-48.png` plus a 2×/8× upscaled version. Also export a JSON of pixel colours so the terminal can render it as CSS grid / canvas with a "drawing in" scanline animation.
- Until the photo exists, use a generated placeholder pixel avatar so nothing breaks.
- Render with `image-rendering: pixelated`.

## 7. Content (single source: `src/data/*.ts`)

Typed with interfaces `Project`, `Experience`, etc. Both modes and `/resume` read from here. Never hard-code content in components.

**Person:** Zhangir Meirbek (he/him) · Kelowna, BC · BASc Electrical Engineering, UBC Okanagan (Aug 2025 – May 2029) · Open to 4- or 8-month co-op · zmeirbek@student.ubc.ca · github.com/Jango1324 · linkedin.com/in/zhangir-meirbek

**Developer side (terminal):**
- **ImmunoLab — Full Stack Developer** (Dec 2025 – Present; Remote, Victoria BC; allergoexpressmed.com). Production medical web platform: Next.js, PostgreSQL (NeonDB), Prisma. Responsive React/TypeScript UI wired to backend APIs and DB. Auth, RBAC, email verification via Resend.
- **UniToMBench — Co-author, LLM research** (Nov 2024 – Sep 2025, arxiv.org/abs/2506.09450). Python benchmarking pipeline across 1,000+ theory-of-mind test cases, +40% evaluation coverage; debugged eval logic, analyzed failure modes across frontier and open-source LLMs (Hugging Face).
- **Mentoria Hub — Hackathon** (June 2026). Full-stack learning platform, Next.js 15 + PostgreSQL + Vercel; 3 core features; PostgreSQL-backed knowledge graph with interactive SVG front end.
- **Personalized Banking Recommender — AI/Data Engineer, team lead** (Hackathon, May 2025). Modular Python pipeline: CSV ingestion → feature engineering → scoring → ranking → Top-4 product recommendations; explainable rule-based scoring; KMeans/UMAP customer archetypes; local LLM (LM Studio) push notifications with deterministic fallback.

**Engineering side (teardown):**
- **JPod — ESP32 portable music player** (June–Aug 2026, GitHub + Demo). ESP32 + 2.4" ST7789 TFT (SPI), rotary encoder, microSD audio, custom 3.5 mm output circuit. Embedded UI: progress, metadata, shuffle, volume, visualizer, 6 themes. Debounced click/double-click/long-press + quadrature encoder handling in C++. Debugged shared power rails, UART, FAT32 ordering, encoder noise, audio routing. Roadmap: direct SD playback, Bluetooth A2DP, album art.
- **Vision-Assisted Pedestrian Detection** (UBC APSC 169, Sep–Nov 2026). Raspberry Pi 4, Python, OpenCV, Pi Camera, MobileNet-SSD. Waiting-zone + dwell-time filtering to cut false activations; GPIO servo camera repositioning; simulated traffic logic (vehicle RED / pedestrian WALK). End-to-end sense → decide → actuate.
- **Bell 407 Helicopter CAD** (UBC APSC 171, Feb–Apr 2026). Detailed engine assembly in SolidWorks from BCIT reference material; integrated into team's full helicopter assembly; ran team meetings and design docs.
- **UAE National Robotics Team — Engineering Lead & Captain** (Sep 2023 – Aug 2024, FIRST Global Challenge, Singapore). Led 6-person team; 17th of 191 countries. Designed/built chassis and intake; integrated mechanical, electrical, software subsystems.

**Skills:** Python, TypeScript, JavaScript, Java, SQL, C++ · React, Next.js, FastAPI, Flask, PyTorch, scikit-learn · PostgreSQL, Prisma, Supabase, Git, Vercel, Linux · ESP32, Arduino, SPI, UART, GPIO, KiCad, SolidWorks, soldering, MATLAB, R, 3D printing.
**Certs:** Machine Learning Specialization (DeepLearning.AI & Stanford Online) · AWS Solutions Architecture Job Simulation (Forage).

Project media goes in `public/projects/<slug>/` (photos, short muted looping MP4/WebM demos, CAD renders). Use placeholders until provided.

## 8. Quality bar

- Lighthouse on `/resume`: ≥95 all categories. Landing: interactive < 3s on mid laptop.
- Lazy-load the 3D scene (`React.lazy`); show a themed loading screen (BIOS-style progress) driven by drei `useProgress`.
- Clamp DPR to [1, 1.75]; pause rendering (`frameloop="demand"`) when tab hidden or in terminal mode.
- **Mobile / low-power / reduced-motion fallback:** detect (WebGL unavailable, `prefers-reduced-motion`, or small touch screen) → offer a lighter 2D version: terminal still works fully, engineering mode becomes an illustrated component grid. Never a blank page.
- Keyboard accessible: Tab to CTAs and parts, Enter to open, Esc to go back. Visible focus rings. ARIA labels on 3D hotspots via `Html`.
- Sound: off by default, toggle in corner. Assets tiny (<100 KB each).
- SEO: titles/meta/OG image per route; `/resume` is the indexed content.
- No console errors. `npm run build` and `npm run lint` must pass before any commit.

## 9. Repo layout

```
src/
  app/            App.tsx, routes, layout, overlay UI (buttons, mode switch, sound toggle, skip link)
  state/          store.ts
  data/           profile.ts, projects.ts, experience.ts, skills.ts
  scene/          Scene.tsx, Desk.tsx, Lighting.tsx, CameraRig.tsx
    pc/           Tower.tsx, SidePanel.tsx, Thumbscrews.tsx, CRT.tsx, Keyboard.tsx, Mouse.tsx,
                  Webcam.tsx, constants.ts
    parts/        SoundCard.tsx, HeatsinkFan.tsx, Motherboard.tsx, Psu.tsx, Ram.tsx, Hdd.tsx,
                  CdromDrive.tsx, FloppyDrive.tsx, Gpu.tsx, RibbonCables.tsx, Hotspot.tsx
    timelines/    powerOn.ts, openUp.ts, focus.ts
  terminal/       Terminal.tsx, commands/*.ts, themes.ts, Avatar.tsx, BootScreen.tsx
  panels/         ProjectPanel.tsx
  pages/          ResumePage.tsx
  fallback/       Lite.tsx
scripts/pixelate.mjs
assets-src/       (raw inputs, not shipped)
public/           avatar/, projects/, resume pdf, og.png, favicon
```

## 10. Working rules for Claude Code

- Work in the phases given by Zhangir; don't jump ahead. Use plan mode for each phase, show the plan, then implement.
- Small, reviewable commits with conventional messages (`feat(scene): …`). One phase ≈ one PR/branch if asked.
- After each phase: run `npm run build`, `npm run lint`, start `npm run dev`, and list exactly what to check in the browser.
- Prefer clarity over cleverness; comment the non-obvious 3D math and timeline ordering.
- Don't add heavy deps without asking (budget: initial JS < 350 KB gz excluding three chunk).
- Never invent résumé facts. If content is missing, use an obvious `TODO:` placeholder and list it at the end of the phase.