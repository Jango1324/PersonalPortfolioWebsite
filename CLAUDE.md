# CLAUDE.md — "Retro PC" Portfolio (Zhangir Meirbek)

This file is the source of truth for this project. Read it fully before every task.
If a request conflicts with this file, ask before deviating.

## 1. Concept

The whole site is a single **late-90s beige PC** — mid-tower case, 15" CRT monitor, cream
keyboard, ball mouse on its own pad — floating as one small/medium, centred composition in a
pure-black **studio-noir void**, lit like a product hero shot: one hard key light, a crisp rim,
almost no fill. No desk, no room, no green haze — colour in the void comes only from the PC's own
emissive details (LEDs, later the CRT screen). It represents Zhangir as both a **developer** and
an **electrical engineer**.

Both paths share the same first beat, then branch:

| Step | What happens |
|---|---|
| Landing | The PC floats down and settles centred in frame, small/medium (~30–35% of viewport height), at a slight ¾ yaw, idling (hover bob, sway, cursor-tilt). |
| **Either button pressed** ("Power on" or "Open it up") | Shared **facing** beat: the overlay fades out, idle motion stops, and the PC rotates smoothly (~1.2s) to face the camera head-on (0° yaw). The camera itself never moves here — only the PC turns. |
| **"Power on"** (after facing) | Developer mode: the power LED lights, the HDD LED flickers, the CRT warms up (a white dot expanding into a dim raster glow), then the camera dollies straight in until the CRT fills the viewport (~1.8s), cross-fading to a retro CRT-style **terminal** (full content in Phase 3; this phase stubs the terminal itself but plays the real warm-up/dolly). An **8-bit portrait** of Zhangir will live in the terminal (`neofetch`). `exit` reverses the entire sequence — dolly out, CRT cools, PC un-faces — back to the centred idle PC. |
| **"Open it up"** (after facing) | Engineering mode: the CRT, keyboard and mouse slide away left/right into the dark and fade; the webcam detaches from the CRT and flies over to join the tower. The tower turns to a ¾ view of its left side, then **explodes along clean axes like a SolidWorks exploded assembly** — side panel, thumbscrews, PSU, heatsink+fan, motherboard, RAM, sound card, webcam, plus dimmer non-project parts (HDD, CD-ROM, floppy, GPU, cables). **Each project part gets a thin leader line to a VT323 label.** Hover brightens the part + shows its label; click flies the camera to frame it and opens a project panel (stub content fine); drag orbits the assembly within limits and springs back; Esc / "Reassemble" reverses everything — parts re-seat, CRT/keyboard/mouse slide back — to the centred idle PC. |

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
- **The hero composition.** One floating arrangement: the CRT beside the tower, the keyboard in front, the ball mouse on its own small dark mousepad to the keyboard's right — composed as a single unit, not scattered props. It must look **premium under a spotlight**, because it's the only thing on screen. Cream/beige plastic `#D9CFB8` must read as **cream, not brown** — watch the lighting recipe (§3.5) and tone mapping for colour drift — with a slight yellowing gradient and subtle generated-noise wear in the roughness map (roughness ~0.6), never flat or uniform; add grime in seams (AO + roughness variation) and 1–2 scuffs. Brushed metal for screws and knobs, PCB green `#1F6F4A` with gold pads, copper for coils and windings. CRT glass gets a clearcoat plus an environment reflection so it doesn't read flat against the black.
  - **Tower**: beige mid-tower, front bezel with power button + HDD LED (flickers on `poweringOn`) + reset button, 5.25" bay covers (CD-ROM with a tray seam, floppy drive with its own eject button), vent grille, screws and panel seams, an embossed generic badge (original design, e.g. "ZH-486" — never a real brand), back I/O with cables running to the CRT and keyboard. A removable **side panel** and **2–3 thumbscrews** at the back stay separate named meshes (Phase 2d explodes them; Phase 6 brings the full teardown polish). Internals modelled now and exploded in Phase 2d's "Open it up" (motherboard, PSU, RAM sticks, CPU heatsink + fan, sound card + internal speaker, GPU, HDD, IDE ribbon cables).
  - **CRT monitor**: ~15" beige CRT with curved, bulging glass (environment reflection + clearcoat), a thick rounded bezel, a deep tapered back with vent slots, control buttons + knobs under the screen, a tilt/swivel stand, and a **webcam clipped on top** (visible from the start, small idle servo pan; detaches and joins the tower during "Open it up") — this is the Pedestrian Detection project's camera.
  - **Keyboard + mouse**: beige keyboard (~0.46 m wide) with sculpted keycap legends (a canvas/atlas texture, not blank caps), function row, numpad, LED indicators, and a coiled cable; a beige ball mouse with its own cable, resting on a small dark mousepad mesh of its own (not just bare void) to the keyboard's right.
  - A badge/stickers nod (e.g. "UBC EE", a pixel lightning bolt, an "ESP32 inside" parody badge) goes somewhere on the case — pick a spot that reads at the hero camera angle. No sticky note or desk-dependent prop — nothing sits beside the PC in the void.
  - Hero budget: up to ~200k triangles, textures ≤ 2048 px for the CRT/tower, total 3D assets < 4 MB.
- **The void.** Pure black background `#030303`, no fog, no visible horizon, no coloured ambient wash. A glossy floor directly under the PC: drei `MeshReflectorMaterial`, blurred and dim but **actually visible** — a real, if faint, mirrored reflection of the PC that fades out radially, never a sharp floor edge. A `ContactShadows` blob under the PC that sharpens as it nears the floor (entrance) and stays crisp at rest. A few slow dust motes drifting through the key light's beam (instanced, subtle, off entirely under `prefers-reduced-motion`).
- **Cinematic lighting — "studio noir"** (see §3.5 for the full recipe): one hard warm-white (~4000K) key spotlight from high above/slightly front-left, narrow cone, crisp shadows, with a faint volumetric cone (true volumetric god-rays stay out of scope); a crisp cool-white (~6500K) rim from behind-right outlining the silhouette; an extremely low fill so shadow sides are never pure black. No coloured rim, no green haze anywhere in the lighting — green appears only from the PC's own emissive LEDs (and later the CRT screen). Postprocessing (via the already-installed `@react-three/postprocessing`): AgX (or ACES with raised exposure, whichever reads the plastic as cream rather than brown — verify with a screenshot) tone mapping on the `Canvas`, subtle bloom on LEDs/screen-glow/rim highlight, light vignette, light film grain. No heavy depth of field.
- **Entrance — "float down & settle"** (`usePcEntrance`/`usePcIdle` in `IntroCamera.ts`, reusing the skip/session/fallback/StrictMode-safe skeleton; see the lesson in §10/memory about the StrictMode "already started" guard — don't reintroduce it): total black → the spotlight flickers on (2 quick flickers, then steady) over ~0.4 s → the PC group descends from above the frame over ~2.8 s, ease-in-out, with a slow quarter-turn ending centred at its ¾ idle angle, a tiny overshoot, then settles. The rim light fades up as it arrives; the contact shadow grows and sharpens as it approaches the floor. The overlay fades in only once it settles. Same rules as before: skippable by click/key/scroll, once per session (`sessionStorage`, try/catch), `?intro` forces a replay, `prefers-reduced-motion` → appears already settled with no motion at all.
- **Idle** (once settled, mode `idle`): a hover bob (±1 cm, ~4 s period) and a slow yaw sway of a few degrees on the PC group; it tilts slightly toward the cursor (max ~4°, damped — no dragging, always framed). The power LED pulses; the CRT stays dark until `poweringOn`. `?debug` swaps in free OrbitControls (clamped, no zoom-through) and logs camera position/target so framing can be hand-tuned; the idle motions pause while `?debug`'s OrbitControls are in use, and also pause for the entire duration of every transition below (`facing` onward) — see §4.
- **Shared "facing" beat** (mode `facing`, triggered by either button): overlay fades out, idle motion stops, the PC group rotates smoothly (~1.2s, ease-in-out) from its ¾ idle yaw to 0° (facing the camera head-on). The camera does not move. On completion the mode branches into `poweringOn` or `exploding`.
- **"Power on" path** (modes `poweringOn` → `booting` → `terminal`; real transform/camera work this phase, terminal *content* stays a stub until Phase 3): power LED switches to its "on" look, the HDD LED flickers more actively, the CRT screen material warms from dark to a dim emissive raster glow (a point expanding to fill the screen), then the camera dollies straight in along its view axis until the CRT fills the viewport (~1.8s, ease-in-out), cross-fading to a DOM terminal stub. `exit` reverses the whole chain — dolly back out, CRT cools, un-face — landing back in `idle`.
- **"Open it up" path** (modes `exploding` → `exploded` → `focus`): CRT, keyboard and mouse slide left/right off into the dark and fade; the webcam detaches from the CRT and flies to the tower assembly. The tower turns to a ¾ view of its left side, then explodes along clean per-part axes, staggered (~1.6s, ease-out), SolidWorks-style: side panel out-left (parks semi-transparent), thumbscrews pop out and line up beside it, PSU up, heatsink+fan toward camera (fan spinning), motherboard stays as the central plane, RAM out on its own axis, sound card+speaker out sideways, webcam near the top; non-project parts (HDD, CD-ROM, floppy, GPU, ribbon cables) explode too, dimmer and not clickable. Each project part gets a thin leader line (dashed along the explode path) to a VT323 label. Camera zooms so the exploded assembly fills ~80% of the viewport. Hover → part brightens + outline + label highlights; click → camera flies to frame the part, `focusPart(id)` opens the project panel (stub content from `src/data` is fine, mode `focus`); drag → limited orbit (±35° yaw, ±15° pitch) that springs back when released; Esc / "Reassemble" → panel closes, parts re-seat in reverse, CRT/keyboard/mouse slide back, landing in `idle`. Keyboard: Tab cycles parts, Enter opens.
- **Reduced motion**: every rotation/dolly/explode above collapses to a short cross-fade instead of a tween; the exploded view simply appears already exploded; no idle bob/sway/tilt anywhere.
- **Layout**: "ZHANGIR MEIRBEK" (small-caps) + the headline sit centred **above** the PC; the "Power on"/"Open it up" buttons sit centred **below** it — same stack on mobile (390px), the PC scaled to fit the width with margins. Sound toggle and "Skip → plain résumé" stay pinned to their corners on both breakpoints. No bright highlight sits directly behind any of the text.
- **Performance budget**: idle composition < 120 draw calls; exploded teardown view < 140 draw calls; ≥ 60 fps at DPR 1.5; first frame interactive < 3 s. `?debug` shows a live draw-call/triangle counter (r3f-perf or similar) alongside the free camera.
- Components inside (each a named group with a hitbox):

| Component mesh | Project | Idle detail |
|---|---|---|
| Sound card + internal speaker | **JPod** (ESP32 music player) | speaker cone pulses subtly |
| Webcam clipped on top of the CRT | **Vision-Assisted Pedestrian Detection** (RPi 4) | tiny red LED blinks, small servo pan |
| CPU heatsink + fan | **Bell 407 Helicopter Engine CAD** (SolidWorks) | fan spins; speeds up on hover |
| Motherboard | **UAE National Robotics Team** (FIRST Global) | traces glow on hover |
| PSU (power supply unit) | **About / Education** (UBC Electrical Engineering, what powers me) | charge indicator |
| RAM sticks | **Skills** (hardware + software) | — |

Also modelled, exploded alongside the rest but dimmer and not clickable: HDD, CD-ROM, floppy drive, GPU, IDE ribbon cables — set dressing until a later phase gives them a project too.

Interaction (mode `exploded`/`focus`): hover → part brightens + outline (drei `Outlines` or emissive bump) + its leader-line label highlights; click → camera flies to frame the part, side panel slides in with project details (`focusPart(id)`); drag → limited orbit of the whole exploded assembly (±35° yaw, ±15° pitch), springs back on release; Esc / close returns to `exploded`, "Reassemble" reverses all the way to `idle`.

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

**Lighting recipe (the void, §3) — "studio noir".** Deliberately desaturated and almost
monochrome: the only colour in the frame should come from the PC's own emissive details, never
from a tinted light. Checked against a screenshot, not just numbers — the beige plastic must read
as `#D9CFB8` cream, not brown.
- **Key**: one hard warm-white spotlight (~4000K, e.g. `#fff1e0`) from high above/slightly
  front-left, a narrow cone (penumbra ~0.3) casting crisp shadows, with a faint visible
  volumetric cone (a soft transparent cone mesh — true volumetric god-rays are out of scope).
  The thing that flickers on at the start of the entrance.
- **Rim**: a crisp cool-white light (~6500K, e.g. `#dbe8ff`) from behind-right, outlining the PC's
  silhouette against the black. Fades up as the PC arrives during the entrance. No colour tint —
  this replaced an earlier phosphor-green rim, which is gone.
- **Fill**: extremely low intensity, just enough that the shadow side of the PC is never pure
  black — this is the only other light in the recipe; there is no separate "kicker" and no
  coloured ambient wash.
- **Accent**: the PC's own emissive details (power LED pulse, HDD LED flicker, later the CRT
  glow) are the *only* source of colour (green, red) in the whole frame — small point lights or
  pure emissive materials, same as before.
- Ground the PC with the `ContactShadows` blob under it, plus a dim `<Environment>` preset (or
  small HDRI) for ambient reflections on plastic/glass, and a floor reflection that's actually
  visible (faint, blurred, fading out radially) rather than nearly invisible. Nothing on the PC
  itself ever falls to pure black — only the void around it is pure black. Tone mapping: AgX (or
  ACES with raised exposure) on the `Canvas` — pick whichever renders the plastic as cream rather
  than brown and verify with a screenshot before calling it done.

## 4. State machine (zustand, `src/state/store.ts`)

```
mode: 'loading' | 'idle' | 'facing' | 'poweringOn' | 'booting' | 'terminal'
    | 'exploding' | 'exploded' | 'focus'
focusedPart: PartId | null
soundOn: boolean   // default false
```

Flow (both paths share the same first step out of `idle`):

```
idle ──(powerOn() or openUp())──> facing ──┬─(was powerOn)─> poweringOn ─> booting ─> terminal
                                            └─(was openUp)──> exploding ──────────────> exploded ──> focus
```

Every arrow reverses: `exit()`/`shutdown` from `terminal` plays the power-on chain backward
(dolly out, CRT cools, un-face) straight to `idle`; `back()` from `focus` returns to `exploded`;
"Reassemble" (or `back()`/Esc from `exploded`) plays the explode chain backward (parts re-seat,
CRT/keyboard/mouse slide back, un-face) straight to `idle`. `facing` remembers which path it was
entered for (set alongside the mode, not inferred) so it knows which chain to continue into once
the rotation finishes.

`facing`, `poweringOn`, `booting`, and `exploding` are **transient**: input is ignored and the
idle bob/sway/cursor-tilt stay paused for their entire duration, including during a reverse play.
`terminal`, `exploded`, and `focus` are **settled** interactive states. Transitions are only
triggered through store actions (`powerOn()`, `openUp()`, `focusPart(id)`, `back()`, `reset()`),
and each action plays/reverses its GSAP timeline. Never drive mode from inside components ad hoc.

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
  - `hardware` — exit to engineering mode (CRT powers off, the PC un-faces and explodes into the teardown view)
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
- **Entrance animation** (first load only): total black → spotlight flickers on → the PC descends from above and settles centred into its idle pose over ~2.8s with a quarter-turn, overlay fades in on arrival (§3 "Entrance"). Skippable (click/key/scroll), once per session (`sessionStorage`, try/catch), off entirely under `prefers-reduced-motion` (appears already settled), replayable via `?intro`.
- **Mode transitions** (facing, power-on dolly, explode/reassemble — §3): every rotation/dolly/explode collapses to a short cross-fade under `prefers-reduced-motion` instead of playing the full tween; the exploded view simply appears already exploded. Ignore input for a transition's whole duration, forward or reverse (§4).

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