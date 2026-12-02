# CLAUDE.md — "Retro PC" Portfolio (Zhangir Meirbek)

This file is the source of truth for this project. Read it fully before every task.
If a request conflicts with this file, ask before deviating.

## 1. Concept

The whole site is a single **late-90s beige PC** — mid-tower case, 15" CRT monitor, beige
keyboard, ball mouse — **floating as one composition in a black cinematic void**, rendered in
real 3D. No desk, no room: the PC is lit by a spotlight on a dark reflective stage, like a product
hero shot. It represents Zhangir as both a **developer** and an **electrical engineer**. The
visitor chooses how to explore:

| Action on landing | Path | Shows |
|---|---|---|
| **"Power on"** (press the tower's power button) | Developer mode | HDD LED flickers, fan spins up, the CRT warms up (a white dot expands into a full raster), boot/POST sequence plays on the CRT, camera pushes into the CRT, cross-fade to a retro CRT-style **terminal**. An **8-bit portrait** of Zhangir lives in the terminal (`neofetch`). `exit` reverses the whole sequence. |
| **"Open it up"** (click a screwdriver / the thumbscrews) | Engineering mode | The PC rotates in place so the tower's left side faces the camera, 2–3 thumbscrews at the back spin out and fall away into the void, the side panel floats off and fades, revealing internals. **Each component = one hardware/engineering project.** Hover highlights + label, click opens a project panel. |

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

## 3. The 3D PC — a floating hero in a void

- **Asset licence rules.** Allowed: **CC0 and CC-BY 3.0/4.0 only.** Never use NC, ND, SA, "editorial", or unclear licences. Every external asset (model, texture, HDRI) gets an entry in `src/data/credits.ts` (title, author, source URL, licence, changes made) — surfaced in the README "Credits" section, a small "Credits" link on `/resume`, and a `credits` terminal command (wire the data now; the command itself ships in Phase 4). Never reproduce real album art, book cover art, or brand logos/trademarks anywhere in the scene.
- **Build it procedurally from primitives** (rounded boxes via drei `RoundedBox`, cylinders, planes) in `src/scene/pc/`. Now that the room is gone, the hero's triangle budget is far more generous (~200k tris) — CC0/CC-BY GLB models (Poly Haven, Kenney, Quaternius, Sketchfab filtered to those licences) may still be used for the CRT, keyboard or mouse where a good one exists and procedural geometry would be disproportionately fiddly; check each licence on its own page, record the credit per the rule above, optimize with gltf-transform (meshopt, textures ≤ 2048 px, KTX2/WebP). The **tower stays procedural** regardless — its side panel, thumbscrews, power button, LEDs and internals must be separate named meshes, since they animate in Phase 6, and a monolithic downloaded mesh can't be used even under an allowed licence. Where no suitable match exists for the CRT/keyboard/mouse, build that part procedurally and say so rather than reaching for a disallowed model. Everything else stays procedural, every component its own mesh/group with a name.
- **Scale: 1 scene unit = 1 real metre.** Tower ~0.20 × 0.45 × 0.45 m, CRT ~0.38 m wide, keyboard ~0.46 m wide — real-world size, carried over unchanged from the desk era. The void itself has no fixed scale constraint beyond that: it's an infinite black stage with a reflective floor directly under the PC, not a room to size against. Don't drift from the PC's own real-world dimensions — it's what makes any future part slot in at the right size without re-deriving one.
- **The hero composition.** One floating arrangement: the CRT beside the tower, the keyboard in front, the mouse resting on a small pad — composed as a single unit, not scattered props. It must look **premium under a spotlight**, because it's the only thing on screen. Beige plastic `#D9CFB8` with a slight yellowing gradient and subtle generated-noise wear in the roughness map (roughness ~0.6) — never flat or uniform; add grime in seams (AO + roughness variation) and 1–2 scuffs. Brushed metal for screws and knobs, PCB green `#1F6F4A` with gold pads, copper for coils and windings. CRT glass gets a clearcoat plus an environment reflection so it doesn't read flat against the black.
  - **Tower**: beige mid-tower, front bezel with power button + HDD LED (flickers on `poweringOn`) + reset button, 5.25" bay covers (CD-ROM with a tray seam, floppy drive with its own eject button), vent grille, screws and panel seams, an embossed generic badge (original design, e.g. "ZH-486" — never a real brand), back I/O with cables running to the CRT and keyboard. A removable **side panel** and **2–3 thumbscrews** at the back stay separate named meshes (Phase 6 pops them into the void). Internals modelled now (not interactive until Phase 6, hidden behind the closed panel): motherboard, PSU, RAM sticks, CPU heatsink + fan, sound card + internal speaker, GPU, HDD, IDE ribbon cables.
  - **CRT monitor**: ~15" beige CRT with curved, bulging glass (environment reflection + clearcoat), a thick rounded bezel, a deep tapered back with vent slots, control buttons + knobs under the screen, a tilt/swivel stand, and a **webcam clipped on top** (visible from the start, small idle servo pan) — this is the Pedestrian Detection project's camera.
  - **Keyboard + mouse**: beige keyboard (~0.46 m wide) with sculpted keycap legends (a canvas/atlas texture, not blank caps), function row, numpad, LED indicators, and a coiled cable; a beige ball mouse with its own cable, resting on a small pad.
  - A badge/stickers nod (e.g. "UBC EE", a pixel lightning bolt, an "ESP32 inside" parody badge) goes somewhere on the case — pick a spot that reads at the hero camera angle. No sticky note or desk-dependent prop — nothing sits beside the PC in the void.
  - Hero budget: up to ~200k triangles, textures ≤ 2048 px for the CRT/tower, total 3D assets < 4 MB.
- **The void.** Pure black background `#050605` (slightly lifted off pure black), no visible horizon. A glossy floor directly under the PC: drei `MeshReflectorMaterial`, blurred and dim, with a radial alpha fade so it melts into black within ~1.5 m of the PC — never a visible floor edge. A soft `ContactShadows` blob under the PC that sharpens as it nears the floor (entrance) and stays crisp at rest. A few slow dust motes drifting through the key light's beam (instanced, subtle, off entirely under `prefers-reduced-motion`).
- **Cinematic lighting** (see §3.5 for the full token/colour recipe): a warm ~3200K hard spotlight from above/front-left with a faint visible volumetric cone (a soft transparent cone mesh — true volumetric god-rays are out of scope), a phosphor-green (`--accent`, `#39FF88`) rim light from behind/right outlining the silhouette, and a dim cool-white kicker from the left separating the CRT from the black. Postprocessing (via the already-installed `@react-three/postprocessing`): ACES (or AgX, if available) tone mapping on the `Canvas`, gentle bloom on LEDs/screen-glow/rim highlight, vignette, very subtle film grain. No heavy depth of field.
- **Entrance — "float down & settle"** (reworks `IntroCamera.ts`, reusing its skip/session/fallback/StrictMode-safe skeleton; see the lesson in §10/memory about the StrictMode "already started" guard — don't reintroduce it): total black → the spotlight flickers on (2 quick flickers, then steady) over ~0.4 s → the PC group itself (not primarily the camera) descends from above the frame over ~2.8 s, ease-in-out, with a slow quarter-turn ending at the ¾ hero angle, a tiny overshoot, then settles into its hover position. The rim light fades up as it arrives; the contact shadow grows and sharpens as it approaches the floor. The overlay headline/buttons fade in only once it settles. Same rules as before: skippable by click/key/scroll, once per session (`sessionStorage`, try/catch), `?intro` forces a replay, `prefers-reduced-motion` → appears already settled with no motion at all.
- **Idle** (once settled): a hover bob (±1 cm, ~4 s period) and a slow yaw sway of a few degrees on the PC group; it tilts slightly toward the cursor (max ~4°, damped — no dragging, always framed). The power LED pulses; the CRT stays dark until `poweringOn`. `?debug` swaps in free OrbitControls (clamped, no zoom-through) and logs camera position/target so framing can be hand-tuned; the idle motions pause while `?debug`'s OrbitControls are in use.
- **Transition stubs** (full animation lands in Phases 3 & 6 — this phase only wires the state and no-ops the GSAP timeline entry points): "Power on" → CRT warm-up → boot on CRT → camera push into the screen → DOM terminal. "Open it up" → PC rotates so the tower's left side faces the camera → thumbscrews pop out and fall into the void → side panel floats away and fades → internals light up.
- **Layout**: desktop — headline/buttons occupy the left third, PC composed centre-right. Mobile — PC upper half, text + buttons below. No bright highlight sits directly behind the text on either breakpoint.
- **Performance budget**: < 120 draw calls, ≥ 60 fps at DPR 1.5, first frame interactive < 3 s. `?debug` shows a live draw-call/triangle counter (r3f-perf or similar) alongside the free camera.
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

**Lighting recipe (the void, §3):**
- **Key**: a warm ~3200K hard spotlight from above/front-left, with a faint visible volumetric cone — the PC's main light and the thing that flickers on at the start of the entrance.
- **Rim**: a phosphor-green (`--accent`, `#39FF88`) light from behind/right, outlining the PC's silhouette against the black. Fades up as the PC arrives during the entrance.
- **Kicker**: a dim cool-white light from the left, just enough to separate the CRT's beige plastic from the void behind it.
- **Accent**: the PC's own lights (power LED pulse, CRT glow once powered) contribute small coloured point lights, same as before.
- Ground the PC with the `ContactShadows` blob under it, plus a dim `<Environment>` preset (or small HDRI) for ambient reflections on plastic/glass. Nothing on the PC itself ever falls to pure black — only the void around it is pure black.

## 4. State machine (zustand, `src/state/store.ts`)

```
mode: 'loading' | 'idle' | 'poweringOn' | 'booting' | 'terminal'
    | 'rotating' | 'unscrewing' | 'teardown' | 'focus'
focusedPart: PartId | null
soundOn: boolean   // default false
```
`rotating` (renamed from `orbiting`) is the "Open it up" step: the floating PC itself turns in
place so the tower's left side faces the camera, rather than the camera orbiting around a fixed
object — matching the void composition, where the PC is the thing that moves, not the camera.
Transitions are only triggered through store actions (`powerOn()`, `openUp()`, `focusPart(id)`,
`back()`, `reset()`), and each action plays/reverses its GSAP timeline. Never drive mode from
inside components ad hoc. Ignore input while a transition is running.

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
- **Asset licensing**: only CC0 / CC-BY 3.0 / CC-BY 4.0 external assets, ever — no NC/ND/SA/editorial/unclear licences. Every one gets a `src/data/credits.ts` entry (title, author, source URL, licence, changes made), surfaced in the README "Credits" section and a "Credits" link on `/resume`; the data is wired in Phase 2b even though the `credits` terminal command itself ships in Phase 4. No real album art, book covers, or brand logos/trademarks anywhere in the scene.
- **Entrance animation** (first load only): total black → spotlight flickers on → the PC descends from above and settles into its hover position over ~2.8s with a quarter-turn, overlay fades in on arrival (§3 "Entrance"). Skippable (click/key/scroll), once per session (`sessionStorage`, try/catch), off entirely under `prefers-reduced-motion` (appears already settled), replayable via `?intro`.

## 9. Repo layout

```
src/
  app/            App.tsx, routes, layout, overlay UI (buttons, mode switch, sound toggle, skip link)
  state/          store.ts
  data/           profile.ts, projects.ts, experience.ts, skills.ts, credits.ts
  scene/          Scene.tsx, Void.tsx, Lighting.tsx, CameraRig.tsx, IntroCamera.ts
    pc/           PC.tsx, Tower.tsx, SidePanel.tsx, Thumbscrews.tsx, CRT.tsx, Keyboard.tsx,
                  Mouse.tsx, Webcam.tsx, constants.ts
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