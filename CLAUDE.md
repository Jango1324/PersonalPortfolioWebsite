# CLAUDE.md — "Old Laptop" Portfolio (Zhangir Meirbek)

This file is the source of truth for this project. Read it fully before every task.
If a request conflicts with this file, ask before deviating.

## 1. Concept

The whole site is a single **old, chunky 2000s-era laptop** sitting on a desk in a dim room, rendered in real 3D.
It represents Zhangir as both a **developer** and an **electrical engineer**. The visitor chooses how to explore:

| Action on landing | Path | Shows |
|---|---|---|
| **"Power on"** (press the power button) | Developer mode | Lid opens, boot/POST sequence plays on screen, camera dollies into the screen, a retro CRT-style **terminal** takes over. An **8-bit portrait** of Zhangir lives in the terminal (`neofetch`). |
| **"Open it up"** (click a screwdriver / the screws) | Engineering mode | Laptop **flips upside down**, screws spin out and pop off, the bottom panel lifts away, revealing internals. **Each component = one hardware/engineering project.** Hover highlights + label, click opens a project panel. |

Visitors can switch modes at any time (terminal command `hardware`, or a "close lid / flip back" button).

**Recruiter escape hatch (non-negotiable):** a small always-visible link "Skip → plain résumé" goes to `/resume`, a fast, accessible, SEO-friendly HTML page with all content. Recruiters may spend 10 seconds; the 3D is a bonus, not a gate.

## 2. Stack

- Vite + React 19 + TypeScript (strict) — pinned to 19 because current `@react-three/fiber` (v9) dropped React 18 support
- three, @react-three/fiber, @react-three/drei, @react-three/postprocessing (light use: bloom on screen/LEDs, subtle vignette)
- Animation: GSAP (timelines for multi-step sequences: lid open, flip, unscrew). Use `useFrame` only for idle loops (fan spin, LED blink).
- State: zustand (single store, see §4)
- Routing: react-router (`/` experience, `/resume` plain page)
- Styling: CSS modules or plain CSS with variables. No Tailwind needed (fine if already preferred — ask).
- Fonts: VT323 (terminal) + Space Grotesk (UI), self-hosted via @fontsource. See §3.5.
- Deploy: Vercel, from GitHub `Jango1324/<repo>`.
- Package manager: npm.
- Dev OS: Windows. Scripts must be cross-platform (no bash-only scripts in package.json).

## 3. The 3D laptop

- **Build it procedurally from primitives** (rounded boxes via drei `RoundedBox`, cylinders, planes) in `src/scene/laptop/`. CC0 low-poly GLB models (Poly Haven, Kenney, Quaternius) are allowed for a handful of complex bench instruments (oscilloscope, bench PSU, helping hands, Raspberry Pi, 3D-printer-style parts) where procedural geometry would be disproportionately fiddly — check each licence, list sources in README credits, Draco/meshopt-compress, keep each file under 300 KB. Everything else stays procedural, every component its own mesh/group with a name.
- **Scale: 1 scene unit = 1 real metre.** The laptop and every prop are built at true size (laptop closed footprint 0.30 × 0.24 m, 0.05 m thick) so the bench reads as an actual desk, not a diorama. Don't drift from this convention — it's what makes new props slot in at the right size without re-deriving one.
- Look: **mid-90s beige brick laptop**, crisp ~3 mm bevels (not pillowy). Thick cream/off-white plastic (#D9CFB8 base, #C7BB9E darker trim, lid slightly smaller than the base with a visible step), slightly yellowed edges, very thick bezels, a small dark CRT-ish screen with a curved-glass reflection, two chunky hinge barrels at the back, a latch + 3 status LEDs (power green) at the front, a floppy-drive slot + eject button and PS/2 + VGA ports on the left edge, a vent grille + power jack on the right edge (barrel cable running to a power brick on the bench), rubber feet, a deep keyboard with tall grey keycaps, a red trackpoint nub, an embossed badge on the lid plus 2–3 stickers (e.g. "UBC EE", a pixel lightning bolt, an "ESP32 inside" parody badge), and a sticky note reading "TODO: get co-op" stuck on the lid's front corner. Small green power LED. Scuffs and wear via generated noise in the roughness map.
- Scene: **a dense, lived-in electrical engineering bench at night** — layered and busy everywhere *except* a clear halo immediately around the laptop, which stays the hero, centre-right of frame, at roughly 35–40% of viewport width. Thick wooden workbench top with a grey ESD mat (subtle grid + a coiled grounding cord) under the laptop. Back wall: a full pegboard with tool silhouettes (pliers, wire strippers, flush cutters, screwdrivers, tweezers), a pinned schematic sheet, a pinned ESP32 pinout card, and hanging cable bundles; a shelf above it holds a labelled small-parts drawer organizer ("RES", "CAP", "LED", "M3", "ESP32"), filament spools, and a cardboard box. Fog fades the far edges so no hard geometry or void shows. Warm 2700K articulated desk lamp (two sprung arms) as the key light, cool blue window rim from back-right, low ambient — nothing important reads pure black.
  - **Instruments** (the stars — each glows/animates, idle only, all disabled under `prefers-reduced-motion`): an oscilloscope with an animated green waveform on its screen (canvas texture or shader), a bench power supply with flickering 7-segment V/A readouts, a digital multimeter with an LCD reading and draped leads, a soldering station (iron in its coil stand, glowing tip, thin smoke wisp, brass tip cleaner), and helping hands with a magnifier holding a small green PCB.
  - **Easter-egg props** (hoverable, one-line jokes, nod to Zhangir's projects): a JPod prototype breadboard (ESP32 + glowing mini TFT + rotary encoder), a Raspberry Pi 4 with a camera on a slowly-panning servo bracket, a 3D-printed turbine/engine model and a robot wheel + intake with a UAE flag sticker (both on the shelf), a coffee mug printed "it works on my machine", and scattered loose parts (resistors, M3 screws, a solder spool, a tape reel, a spudger, cable ties) — instance the repeated small ones.
  - Performance budget for this scene: < 200k triangles total, < 150 draw calls (instance screws/resistors/other repeated parts, merge static geometry), textures ≤ 1024 px (KTX2 where available), ≥ 55 fps on a mid laptop at DPR 1.5. `?debug` shows a live draw-call/triangle counter (r3f-perf or similar) alongside the free camera.
- Camera: fixed cinematic rig with gentle mouse parallax on landing (±2° max); `?debug` swaps in free OrbitControls and logs camera position/target so framing can be hand-tuned. Limited OrbitControls (clamped angles, no zoom-through) only in engineering mode.
- Components inside (each a named group with a hitbox):

| Component mesh | Project | Idle detail |
|---|---|---|
| Speaker module + audio jack board | **JPod** (ESP32 music player) | speaker cone pulses subtly |
| Camera module (ribbon cable to board) | **Vision-Assisted Pedestrian Detection** (RPi 4) | tiny red LED blinks |
| Cooling fan + heatsink | **Bell 407 Helicopter Engine CAD** (SolidWorks) | fan spins; speeds up on hover |
| Chassis frame / motherboard | **UAE National Robotics Team** (FIRST Global) | traces glow on hover |
| Battery pack | **About / Education** (UBC Electrical Engineering, what powers me) | charge indicator |
| RAM sticks / CPU | **Skills** (hardware + software) | — |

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
| laptop plastic | `#D9CFB8` / `#C7BB9E` | 3D shell |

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
    | 'flipping' | 'unscrewing' | 'teardown' | 'focus'
focusedPart: PartId | null
soundOn: boolean   // default false
```
Transitions are only triggered through store actions (`powerOn()`, `openUp()`, `focusPart(id)`, `back()`, `reset()`), and each action plays/reverses its GSAP timeline. Never drive mode from inside components ad hoc. Ignore input while a transition is running.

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
  - `hardware` — exit to engineering mode (lid closes, laptop flips)
  - `exit` / `shutdown` — back to the laptop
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
    laptop/       Laptop.tsx, Lid.tsx, Base.tsx, Keyboard.tsx, Screen.tsx, Screws.tsx, BottomPanel.tsx
    parts/        Speaker.tsx, CameraModule.tsx, Fan.tsx, Motherboard.tsx, Battery.tsx, Ram.tsx, Hotspot.tsx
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