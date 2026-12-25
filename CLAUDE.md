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
| **"Power on"** (after facing) | Developer mode: the power LED lights, the HDD LED flickers, the CRT degausses (a wobble "thunk") and warms up (bright dot → horizontal line → full raster), then a **continuous** camera dolly (no cut, no cross-fade) carries the view from the facing pose to a final framing where the CRT screen fills ~85% of the viewport. The terminal then **lives on the glass itself** — rendered into a canvas texture mapped onto the curved screen mesh, under a CRT shader (barrel curvature, scanlines, phosphor glow, RGB mask, flicker, a slow rolling band, corner vignette) with a separate reflective glass layer on top. Full command content ships in Phase 3/4; this phase builds the real in-screen rendering/input pipeline. An **8-bit portrait** of Zhangir will live in the terminal (`neofetch`). `exit` reverses the entire sequence — screen collapses to a line, then a dot, then off, camera pulls back, PC un-faces — back to the centred idle PC. |
| **"Open it up"** (after facing) | Engineering mode, **inside the case** (Phase 6 — replaces the earlier radial-explode teardown entirely): the CRT, keyboard and mouse dim and slide slightly aside (no longer flying off-screen); the camera moves to the tower's own ¾-left angle; 2–3 thumbscrews spin out (and vanish) at the back edge; the side panel swings open on its rear edge like a real hinged door; the camera then pushes in until the opened interior fills ~80% of the viewport. The webcam stays a static, non-interactive accessory clipped on the CRT throughout — it no longer detaches or joins the tower. Every internal part stays in its real assembled position — **nothing explodes or moves apart**; only the reveal (panel/screws) and the camera move. **No labels are visible by default.** Hovering a part gives it a subtle outline + slight lift, dims every other part a little, and shows one terminal-style callout (IBM Plex Mono 13px: `> /dev/gpu0`, the project title, `[ENTER] open_`); click eases the camera closer to the part and opens the project panel; a limited orbit (±25° yaw, ±10° pitch) is live once settled inside, springing back on release; Tab/Shift+Tab cycles parts, Enter opens, Esc/"Close it up" reverses everything — door swings shut, screws spin back in, CRT/keyboard/mouse slide back — to the centred idle PC. |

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
  - **Tower**: beige mid-tower, front bezel with power button + HDD LED (flickers on `poweringOn`) + reset button, 5.25" bay covers (CD-ROM with a tray seam, floppy drive with its own eject button), vent grille, screws and panel seams, an embossed generic badge (original design, e.g. "ZH-486" — never a real brand), back I/O with cables running to the CRT and keyboard. A removable **side panel** (a real hinged door, swinging open on its rear edge — Phase 6) and **2–3 thumbscrews** at the back (spin out and vanish — Phase 6) stay separate named meshes. The outer shell itself is built as separate wall slabs (back/top/bottom/far side + the front bezel), **not** one sealed box, so the side-panel face is a genuine opening onto a real cavity rather than a shell that simply fades out. **(Phase 6c)** Internals are assembled like a **real ATX mid-tower**, not just clustered near one spot: the motherboard is a large PCB lying flat against the far inner wall on standoffs, filling most of it, with its I/O shield at the back-top; the AGP graphics card and ISA sound card plug into the board's lower-half slots and stick out toward the viewer, their metal brackets toward the back wall; the CPU + heatsink/fan sit upper-middle with 2 RAM sticks (of 3 slots) to the CPU's right; the PSU occupies the top-back corner; the CD-ROM (5.25") and floppy (3.5") bays stay top-front, with the HDD in its own 3.5" cage lower-front; grey IDE ribbon cables and a separate PSU power-cable bundle run as real paths between the motherboard's headers and each drive/PSU (`RibbonCables.tsx`'s `CableRun`s, computed from each part's actual assembled position in `Tower.tsx` rather than one static floating clump) — nothing floats, everything is attached to something it's plugged into or screwed to. Every part is modelled in full, authentic late-90s detail — chips, capacitors, card-slot sockets, silkscreen, edge connectors, a chipset heatsink, BIOS chip, CMOS battery — and revealed by the door opening in Phase 6's "Open it up" path, never by exploding apart.
  - **CRT monitor**: ~15" beige CRT with curved, bulging glass (environment reflection + clearcoat), a thick rounded bezel, a deep tapered back with vent slots, control buttons + knobs under the screen, a tilt/swivel stand, and a **webcam clipped on top** (visible from the start, small idle servo pan; detaches and joins the tower during "Open it up") — this is the Pedestrian Detection project's camera.
  - **Keyboard + mouse**: beige keyboard (~0.46 m wide) with sculpted keycap legends (a canvas/atlas texture, not blank caps), function row, numpad, LED indicators, and a coiled cable; a beige ball mouse with its own cable, resting on a small dark mousepad mesh of its own (not just bare void) to the keyboard's right.
  - A badge/stickers nod (e.g. "UBC EE", a pixel lightning bolt, an "ESP32 inside" parody badge) goes somewhere on the case — pick a spot that reads at the hero camera angle. No sticky note or desk-dependent prop — nothing sits beside the PC in the void.
  - Hero budget: up to ~200k triangles, textures ≤ 2048 px for the CRT/tower, total 3D assets < 4 MB.
- **The full void.** Pure `#000` background, no fog, no ground plane, no reflective floor, no contact shadow — nothing in frame but the PC and the light that hits it (the floor/`MeshReflectorMaterial`/`ContactShadows` setup from Phases 2b-2d is removed, not just hidden). **(Phase 2h)** The dust motes from Phase 2f are removed too, along with the volumetric light-shaft mesh they drifted inside — see "Lighting" below, "no visible beams" is now a hard rule, not just a look.
- **Framing.** Camera pulled back further than Phase 2d so the PC occupies ~22-25% of viewport height. The PC's bounding box is centred at the exact viewport centre - computed from the actual 3D bounding box (e.g. `Box3.setFromObject`), not eyeballed - both horizontally and vertically; the headline/buttons sandwich it top and bottom without ever shifting its position. Same centring rule on mobile (390x844), where the PC reads at ~70% of the viewport width.
- **Lighting without visible beams — "product-shot" recipe (Phase 2h, replaces the Phase 2f/2g "top spotlight + rim" volumetric-cone look entirely)** (see §3.5 for the full recipe): the Phase 2c–2g volumetric cone (drei's `SpotLight volumetric` helper or a shader-based beam mesh) and its dust motes are gone — **no light shaft of any kind anywhere, nothing passing through the CRT or the case, in idle or any other mode.** In their place: a soft warm key (~4000K) from front-left-above (same position/target tuning as Phase 2f/2g, still clear of the editorial text block, still aimed at the CRT/tower's own mid-height so the falloff toward the base stays gradual) built from a plain, non-`volumetric` `SpotLight` with a wide angle and full penumbra — a broad gradient wash, not a hard-edged cone — or a `RectAreaLight` where one reads better; either way, **no beam geometry, no cone mesh, nothing rendered in the air between the light and the PC.** Two crisp cool-white rims trace the silhouette's edges **asymmetrically**: a strong one from behind-right, a weaker one from behind-left. A very dim fill (a hair of ambient) keeps the gradient soft all the way toward the base instead of a hard black cutoff or a hot spot. No coloured rim, no green haze anywhere in the lighting - green appears only from the PC's own emissive LEDs (and the CRT screen, once rendered). **The CRT glass shows no glare arc in idle or powered-on views** — excluded from the key light's layer entirely (`NO_KEY_LIGHT_LAYER`), and its clearcoat is low + diffuse (`clearcoatRoughness` high) so even the faint `<Environment>` IBL reads as a soft sheen rather than a crisp reflected arc; an elliptical or arc-shaped glare on the glass is a bug, not a look, in every mode. Postprocessing (via the already-installed `@react-three/postprocessing`): AgX tone mapping on the `Canvas`, subtle bloom scoped to LEDs only (not a general luminance-threshold bloom that catches the whole key-lit beige, which washes out the cream read), light vignette, light film grain. No heavy depth of field. The beige must still read as cream, not brown, exactly where the key light hits it - verify with a screenshot.
- **Entrance — "float down & settle"** (`usePcEntrance`/`usePcIdle` in `IntroCamera.ts`, reusing the skip/session/fallback/StrictMode-safe skeleton; see the lesson in §10/memory about the StrictMode "already started" guard — don't reintroduce it): total black → the spotlight flickers on (2 quick flickers, then steady) over ~0.4 s → the PC group descends from above the frame over ~2.8 s, ease-in-out, with a slow quarter-turn ending centred at its ¾ idle angle, a tiny overshoot, then settles. The rim light fades up as it arrives; the contact shadow grows and sharpens as it approaches the floor. The overlay fades in only once it settles. Same rules as before: skippable by click/key/scroll, once per session (`sessionStorage`, try/catch), `?intro` forces a replay, `prefers-reduced-motion` → appears already settled with no motion at all.
- **Idle** (once settled, mode `idle`): a hover bob (±1 cm, ~4 s period) and a slow yaw sway of a few degrees on the PC group; it tilts slightly toward the cursor (max ~4°, damped — no dragging, always framed). The power LED pulses; the CRT stays dark until `poweringOn`. `?debug` swaps in free OrbitControls (clamped, no zoom-through) and logs camera position/target so framing can be hand-tuned; the idle motions pause while `?debug`'s OrbitControls are in use, and also pause for the entire duration of every transition below (`facing` onward) — see §4.
- **Shared "facing" beat** (mode `facing`, triggered by either button): overlay fades out, idle motion stops, the PC group rotates smoothly (~1.2s, ease-in-out) from its ¾ idle yaw to 0° (facing the camera head-on). The camera does not move. On completion the mode branches into `poweringOn` or `opening`.
- **"Power on" path** (modes `poweringOn` → `booting` → `terminal`; the full in-screen rendering/input pipeline is real this phase, terminal *command content* stays a stub until Phase 3/4): power LED switches to its "on" look, the HDD LED flickers more actively, the CRT degausses (a wobble "thunk"), then warms up (bright dot → horizontal line → full raster), then boot text appears on the glass. A single **continuous** camera move (~2.2s, ease-in-out, no cut/fade) carries the view from the facing pose to a final framing where the **CRT screen opening sits centred exactly in the viewport, the bezel visible by an even margin on every side**, and the tower/stickers end up out of frame or visibly darkened — never a half-visible case edge competing with the screen. The screen opening itself is **4:3 with rounded corners** (a rounded-rect mask in the screen geometry/shader, not a flat rectangular plane). While powered on, the key light's influence on the glass layer is faded to zero (or the glass is excluded from it outright via layers) so there is **no elliptical glare** across the screen — screen content must stay fully clear and legible, this is a bug class to watch for, not a look. The terminal itself renders into a high-resolution canvas texture (≥2048×1536) mapped onto the curved screen mesh, composited through a CRT shader — barrel curvature, scanlines, phosphor glow/bloom, a subtle RGB mask, gentle flicker, a slow rolling band, corner vignette — plus a separate glass layer on top with faint environment reflections only (no live key-light specular). Input: a visually hidden, auto-focused `<textarea>` captures typing (clicking/tapping the screen focuses it); a visually-hidden but screen-reader-reachable DOM mirror with `aria-live="polite"` announces terminal output; clickable links are hit-tested by raycasting into the screen mesh's UV space. Text renders at a size legible at 1440×900 (≥18px-equivalent on the canvas, accounting for the texture's resolution and the screen's apparent size). On portrait mobile the screen framing adapts to the viewport width, and a "plain text mode" toggle swaps to a full DOM terminal fallback for accessibility/readability. `exit` reverses the entire chain — screen collapses line → dot → off, the camera pulls back continuously to the facing pose, the PC un-faces — landing back in `idle`.
- **"Open it up" path** (modes `opening` → `open` → `focus`; Phase 6, replacing the earlier radial-explode teardown entirely): CRT, keyboard and mouse dim and slide only slightly aside (not off-screen) and fade partway; the webcam stays put on the CRT, static and non-interactive. The camera eases to the tower's own ¾-left angle; 2–3 thumbscrews at the back spin on their own axis, pop outward a touch, and fade fully away; the side panel then swings open on its rear edge like a real hinged door (~100°, staggered after the screws); the camera then pushes in along that same ¾ angle until the opened interior fills **~80% of the viewport**. **Every internal part stays exactly where it's assembled — nothing moves, nothing explodes outward.** The motherboard lies flush against the now-open face; CPU heatsink+fan, RAM, AGP graphics card and ISA sound card sit in their real sockets; the PSU sits at the top with its cable bundle; HDD, CD-ROM and floppy sit in their bays with grey ribbon cables and a separate power-cable bundle running between them — all modelled in authentic, highly detailed late-90s fashion (chips, capacitors, card-slot sockets, silkscreen, edge connectors — see the Tower bullet above). Lighting transitions over the opening beat from the idle recipe to a **soft, cool-white interior fill** — a couple of high-penumbra lights placed just inside the cavity, aimed inward, enough that every part reads clearly with no harsh spots or hot specular glare; this reverses cleanly on "Close it up". **(Phase 2h)** The cavity was overexposed — case walls blowing out to pure white and the PSU reading as if it glowed — from a combination of the interior fill running too hot and the walls' **interior-facing** surfaces reusing the cream exterior plastic, which bounces far more light back than a real case interior would. Fixed by: the interior fill cut to ~40% of its Phase 6 intensity (`InteriorLighting.tsx`'s `INTENSITY_SCALE`); the back/top/bottom/far-side walls' interior faces (the faces the open-door camera actually looks at — the exterior faces keep the cream plastic) given their own mid-grey galvanized-steel material (roughness ~0.5, slight metalness, `theme.interiorSteel`) via a per-face material array (box geometry's own face-group order), rather than every wall still sharing one single beige material inside and out; the PSU kept as a beige/grey box with its fan-grille vent dots (already correct), just with a touch of metalness added. A subtle warm rim "from outside" falls out of the idle key/rim lights' own existing fade curve (`Lighting.tsx`'s `idleFactor`, which never reaches exactly zero as the case opens) rather than a separate light defined for it. Nothing on any part should ever clip to pure white — every surface stays readable. **No labels are visible by default.** Hovering a part gives it a subtle outline + a slight lift, dims every other part a little (not the earlier ~40% — this is a gentler reveal since parts aren't physically separated), and shows exactly one terminal-style callout clamped inside the viewport and never overlapping the hovered part, with a 1px dashed leader line (off-white for a project part, a more muted tone for a non-project one): IBM Plex Mono 13px, off-white, no fill (or a 1px off-white-at-30%-opacity border), max-width 280px. A project part reads as three lines — e.g. `> /dev/gpu0`, the project title ("Vision-Assisted Pedestrian Detection"), and `[ENTER] open_` with a blinking green block cursor; a non-project part (never clickable) reads as one line only — `> /dev/hdd0  ide hard disk` — no project title, no ENTER hint. Touch: first tap = hover state, second tap = open (non-project parts only ever hover, never open). Click (or second tap) → camera eases closer to frame the part, `focusPart(id)` opens the project panel (mode `focus`); drag → limited orbit (±25° yaw, ±10° pitch) that springs back when released; Tab/Shift+Tab cycles the 6 clickable parts, Enter opens the currently-hovered one; Esc / "Close it up" → panel closes, thumbscrews/panel/CRT/keyboard/mouse reverse in order, lighting reverses to the idle recipe, landing in `idle`. This phase stayed fully procedural (no external models exist in `assets-src/` to swap in yet) — see `docs/model-shortlist.md` for a future model-swap pass.
- **Reduced motion**: every rotation/dolly/door-swing above collapses to a short cross-fade instead of a tween; the interior view simply appears already open; no idle bob/sway/tilt anywhere.
- **Layout — editorial poster grid, no rules (Phase 2h, replaces the Phase 2g rule-and-wordmark grid)**: full-bleed, top to bottom — **no horizontal rules anywhere; the dot words float directly on black.** A **giant custom dot-matrix wordmark** reading "MEIRBEK ZHANGIR" (desktop: one line; mobile ≤600px: "MEIRBEK" / "ZHANGIR" stacked so the dots stay legible), inset by **~2vw of margin** on every breakpoint from 390px to 2560px rather than running truly edge-to-edge — both dot words must stay fully inside the viewport at every size; an **info row** (small-caps IBM Plex Mono 12px, off-white at 70%) — left "ELECTRICAL ENGINEERING @ UBC · DEVELOPER", centre "● SYSTEM IDLE" (the dot pulses), right "KELOWNA, BC"; the PC's **middle band** (no DOM content of its own — the 3D canvas shows through; camera re-aimed so the PC sits centred in this band and never overlaps the wordmarks, §3 "Framing") now also hosts the two **edge-fade choice panels** (below) anchored to its far left/right edges; a second giant dot-matrix wordmark reading "PERSONAL WEBSITE" (same responsive rule). **"Skip → plain résumé" and the sound toggle ("Sound: On/Off") sit together at the info row's right end, always visible in every mode** (Phase 2h moves them off the old mid-screen-right floating position, which would now sit on top of the right-hand choice panel) — nothing floats mid-screen any more. Both render as their own fixed, non-fading cluster (`.persistentCluster`) visually aligned with the info row rather than as part of its fading markup, so CLAUDE.md §1's non-negotiable recruiter escape hatch (and the sound toggle alongside it) stays reachable through every mode, not idle-only. Everything else (both wordmark rows, the info row, the choice panels) fades together when leaving `idle` and returns when idle resumes — see §3.5 "Typography" for the dot-matrix wordmark itself, and "Edge-fade choice panels" below for the panels.
- **Edge-fade choice panels (Phase 2h, replaces the Phase 2f/2g centred action-row buttons entirely)**: an original, game-style decision UI — two tall panels on the far left and far right of the viewport, each ~22% of viewport width (widening slightly on hover/focus), vertically spanning the PC's middle band, fading in from the screen edge (a black → transparent gradient, with a faint off-white edge glow and thin corner brackets at the two edge-side corners). Left panel: big "POWER ON" (IBM Plex Mono ~32–40px, letter-spaced, uppercase), a small ⏻ icon, the hint "→ terminal". Right panel: big "OPEN IT UP", a small icon, the hint "→ hardware". Hover/focus: that panel's gradient brightens and widens slightly, its text glows a faint phosphor green, the corner brackets brighten to the same green, the *other* side dims a little, and the PC turns **~6°** toward the hovered side (`hoveredChoiceSide` in the zustand store, read by `IntroCamera.ts`'s `usePcIdle` — overrides the ordinary cursor-tilt while a side is hovered/focused, same damped easing). Click (or Enter while a `<button>` panel has native focus) confirms immediately. Keyboard: **←/→ or A/D selects a side** (highlights it, turns the PC) without activating it; **Enter confirms** whichever side is currently selected; Tab reaches each panel as a real, individually focusable `<button>`. Touch: a tap is a direct activation, same as a click — these are primary CTAs, not a hover-then-open hotspot like the "Open it up" parts. Disabled (no-op) whenever `mode !== 'idle'`, same as the old buttons. **Mobile (≤600px): the two panels become two large full-width bars stacked under the PC** (no edge-gradient overlay, a plain bordered bar each, hint text dropped to save vertical space) rather than edge overlays, so they never compete with the canvas for a narrow viewport's width.
- **Interior materials (Phase 6c)**: brushed mid-grey galvanized-steel walls (`theme.interiorSteel`, Phase 2h) stay as the cavity's own surfaces; every PCB (motherboard, GPU, sound card) is a shade glossier than flat plastic (roughness ~0.42–0.5, a touch of metalness) so it picks up a visible sheen rather than reading as matte cardboard; metal parts (heatsinks, PSU shell, HDD's aluminium top, card brackets) carry real metalness (0.5–0.75) + low roughness so the shared `<Environment>` IBL (already present from Phase 2h) gives them a genuine reflection instead of a flat grey fill. The soft cool interior light + the warm rim bleeding in from outside (both Phase 2h, §3.5 "Open it up path") are unchanged by this pass.
- **Performance budget**: idle composition < 120 draw calls; interior-open view < 160 draw calls (more detailed geometry than the old explode view, offset by `Instances` use for repeated small parts — chips, caps, vents, screws); **≥ 55 fps** at DPR 1.5 while inside the case (idle composition keeps the general ≥ 60 fps bar); first frame interactive < 3 s. `?debug` shows a live draw-call/triangle counter (r3f-perf or similar) alongside the free camera — report the actual draw-call count for the interior view in each Phase 6 PR.
- Components inside (each a named group with a hitbox):

| Component mesh | Project | Idle detail |
|---|---|---|
| Sound card + internal speaker | **JPod** (ESP32 music player) | speaker cone pulses subtly |
| CPU heatsink + fan | **Bell 407 Helicopter Engine CAD** (SolidWorks) | fan spins; speeds up on hover |
| Motherboard | **UAE National Robotics Team** (FIRST Global) | traces glow on hover |
| AGP graphics card | **Vision-Assisted Pedestrian Detection** (RPi 4) | — |
| PSU (power supply unit) | **About / Education** (UBC Electrical Engineering, what powers me) | charge indicator |
| RAM sticks | **Skills** (hardware + software) | — |

The webcam stays a non-interactive accessory clipped on top of the CRT (tiny red LED blinks, small servo pan) — it's no longer tied to a project or to the case-opening sequence (Phase 6). Also modelled inside the case, revealed by the door but dimmer and not clickable: HDD, CD-ROM, floppy drive, IDE ribbon cables + a separate power-cable bundle — set dressing until a later phase gives them a project too.

Interaction (mode `open`/`focus`; Phase 6): nothing is labelled by default; hover → part gets a subtle outline + slight lift (drei `Outlines` or emissive bump) + every other part dims a little + one terminal-style callout with a leader line (component name, project title, "click to open"), clamped on-screen and never overlapping the part; click → camera eases closer to frame the part, side panel slides in with project details (`focusPart(id)`); touch: first tap hovers, second tap opens; Tab/Shift+Tab cycles the 6 clickable parts, Enter opens; drag → limited orbit inside the case (±25° yaw, ±10° pitch), springs back on release; Esc / close returns to `open`, "Close it up" reverses all the way to `idle`.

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
| `interiorSteel` | `#8A8E91` | case interior walls (mid-grey galvanized steel, Phase 2h) |

- The **default terminal theme is green**. The other 5 `theme` options stay available.
- Text contrast must pass WCAG AA on the résumé page. On that page, use `--accent` for links and accents only, never for body text.

**Typography:**
- **Dot-matrix wordmark (Phase 2g, replaces the Phase 2f IBM Plex Mono headline; glyphs/margins
  revised Phase 2h)**: the landing name ("MEIRBEK ZHANGIR") and tagline ("PERSONAL WEBSITE") are
  each a custom, original 5×7 dot-matrix glyph grid — never Nothing's NDot font or any other
  third-party dot font — rendered as SVG circles, off-white `#EDE6D6`, each wordmark inset by
  **~2vw of margin on every side at every breakpoint from 390px to 2560px** (letters condensed,
  inter-letter gap ~20% of dot size) rather than the old true edge-to-edge bleed — **both dot
  words must stay fully inside the viewport**, never clipped. **(Phase 2h)** M, Z, K, W, R and G
  were reviewed against a rendered ASCII dump of their 5×7 bitmaps (`src/app/dotMatrixFont.ts`)
  for legibility: M and its vertical mirror W were redesigned so the shoulder/centre-point only
  occupies the top (M) or bottom (W) third of the glyph, with plain full-height legs for the
  rest, instead of a second full-height vertical stroke running the whole letter; G's top cap was
  symmetrized to match its bottom (`01110` both) so only the inward bar breaks the ring, instead
  of a wider, lopsided top cap; Z, K and R were reviewed and kept — a single-column-per-row
  diagonal is already the cleanest a 5-wide Z can be, K's diagonal already meets its stem cleanly,
  and R's leg already breaks away from the bowl cleanly. Unlit dots (every cell in a letter's 5×7
  box that isn't part of the glyph) sit at a flat 6% opacity so the grid is always faintly
  visible, even before it's scanned in. On first load the dots "power on" like LEDs in a fast
  left-to-right scan with a slight random stagger (~1.2s total), roughly synced with the PC's
  float-down; leaving `idle` later reverses the scan (right-to-left power-off), and returning to
  `idle` scans it back in. The wordmark SVGs are `aria-hidden`; the real text lives once each in a
  visually-hidden `<h1>`/`<p>` instead. `prefers-reduced-motion`: no scan, dots appear at their
  final state instantly. Mobile (≤600px): each wordmark's two words stack onto their own line
  ("MEIRBEK" / "ZHANGIR", "PERSONAL" / "WEBSITE") so the dots stay large enough to read — see §3
  "Layout". **There are no horizontal rules anywhere in this layout (Phase 2h) — the dot words
  float directly on black.**
- **IBM Plex Mono (500 weight)**, small-caps, 12px, off-white at 70% opacity, for the info row
  (role/status/location) between the top wordmark and the PC; small mono caps for the choice-panel
  buttons.
- **VT323** stays inside the terminal only (boot screen, loading screen, 3D labels, the 404
  page). Large base size (~22px), because VT323 runs small.
- **Space Grotesk** for overlay UI buttons — off-white text, a 1px `#EDE6D6` border at 40%
  opacity, no fill; phosphor green `--accent` appears only on hover/focus and for cursors, never
  as the resting state — plus the project panel and the `/resume` page.
- Self-host all three (IBM Plex Mono, VT323, Space Grotesk) with @fontsource and preload VT323.

**CRT effect: medium, now rendered on the actual 3D screen (§3 "Power on path").** The terminal
is no longer a full-viewport DOM overlay — it's a canvas texture mapped onto the curved CRT mesh,
shaded in real time:
- Barrel curvature, visible scanlines (~0.15 opacity), phosphor text glow/bloom, a subtle RGB
  mask, a slow rolling band, and a corner vignette baked into the shader, not CSS.
- Flicker only during boot/degauss and transitions, never while the user is reading.
- Turn it all off with `prefers-reduced-motion`, the `crt off` command, or the "plain text mode"
  toggle (which also swaps in a full DOM terminal fallback — see §3 "Power on path").

**Tone: FULL FUN** (but the `/resume` page stays strictly professional). Lean into jokes and secrets:
- More terminal easter eggs: `sudo hire-me`, `rm -rf /`, `coffee`, `ls -a` (reveals hidden `.secrets`), `cowsay`, `matrix` (rain effect), `fortune` (EE/dev jokes), `snake` (playable mini-game in the terminal), `konami` (Konami code anywhere unlocks a "turbo" mode where the fan spins like a jet engine), `ping recruiter`, `uptime`, `whois zhangir`, `make coffee`, `git blame` (blames the intern).
- Hoverable workbench props with one-liners. Example: the multimeter says "reads 0Ω of stress".
- Funny but readable loading-screen lines ("Reticulating splines… calibrating trackpoint… desoldering bugs…").
- A 404 page styled as a kernel panic.
- Jokes must never block navigation or hide content. Everything important is reachable in ≤ 2 clicks.

**Sound:**
- SFX only: boot chime, HDD seek clicks, fan whirr, screw pings, panel clunk, keyboard clicks while typing in the terminal.
- **Off by default**, with a speaker toggle — a small text link next to "Skip → plain résumé" in the always-visible top-right cluster (Phase 2h; Phase 2g had it as a text link inside the fading info row, Phase 2f before that as its own pinned corner button) — always reachable in every mode, same as the résumé skip link. Remember the choice in localStorage, wrapped in try/catch.
- Keep each file < 100 KB, preferably synthesized with WebAudio where possible.

**Lighting recipe (the full void, §3) — "product-shot" (Phase 2h, replaces the Phase 2f/2g
"top spotlight + rim" volumetric-cone recipe entirely).**
Deliberately desaturated and almost monochrome: the only colour in the frame should come from
the PC's own emissive details, never from a tinted light. Checked against a screenshot, not just
numbers — the beige plastic must read as `#D9CFB8` cream, not brown.
- **Key**: one soft warm-white light (~4000K, e.g. `#fff1e0`) from **front-left-above** — not
  directly overhead (Phase 2e-A's purely-overhead key left the front faces of the
  tower/CRT/keyboard under-lit; an angled key gives them a clear light→shadow falloff), aimed at
  the CRT/tower's own mid-height rather than keyboard/floor height (Phase 2g) so the light falls
  off gradually toward the base instead of raking it. Position/target (`sceneConstants.ts`-style
  tuning, `Lighting.tsx`'s `KEY_POSITION`/`KEY_TARGET`) carried over unchanged from Phase 2f/2g's
  own projection against the idle camera matrix at 1440×900, so it stays clear of the editorial
  text the same way it always has. **(Phase 2h) No volumetric beam, no cone mesh, no shader-based
  light shaft — nothing renders in the air between the light and the PC, in any mode.** The
  Phase 2c–2g attempts (a plain `meshBasicMaterial` cone, then drei's volumetric `SpotLight`
  helper) both eventually read as a solid wedge or bled through other camera angles; Phase 2h
  removes the whole beam-as-geometry approach rather than continuing to patch it. Use a plain,
  non-`volumetric` `SpotLight` with a **wide angle and full penumbra** (a broad, soft gradient
  wash, not a hard-edged cone) — or a `RectAreaLight`, with `RectAreaLightUniformsLib` initialized
  once, where it reads better for a given surface — and verify by screenshot that the falloff
  reads as a smooth gradient toward the bottom with **no hot spots**. The thing that flickers on
  at the start of the entrance.
- **Rim ×2, asymmetric**: crisp cool-white lights (~6500K, e.g. `#dbe8ff`) from **back-right
  (strong)** and **back-left (weaker)**, tracing the silhouette's edges on both sides with a
  clear strong/weak read rather than the identical pair from Phase 2e-A. Fade up as the PC
  arrives during the entrance. No colour tint on either.
- **Bounce**: removed entirely (Phase 2g) — the Phase 2f warm point light under the keyboard was
  producing a blown-out hot spot at the tower's base rather than a soft fill; the retargeted key
  (above) handles the base's gradual falloff on its own.
- **Fill**: very dim — a hair of ambient, nothing more. Shadow sides fall almost to black but
  keep their form thanks to self-shadowing, not a filled-in ambient wash; the fill exists only so
  the gradient toward the base stays soft rather than cutting hard to black. No separate
  "kicker", no coloured ambient.
- **Accent**: the PC's own emissive details (power LED pulse, HDD LED flicker, the CRT glow once
  rendered) are the *only* source of colour (green, red) in the whole frame — small point lights
  or pure emissive materials, same as before.
- **CRT glass**: no hot specular glare from the key light — exclude the glass layer from the key
  light's influence (material/layers, or fade the key's effect on it to zero once `poweringOn`)
  and use only a faint, diffuse (low clearcoat, high `clearcoatRoughness`) environment reflection
  instead. **(Phase 2h)** "No glare arc" is now explicit for **every** mode, not just powered-on:
  an elliptical *or* arc-shaped glare on the screen is a bug, not a look, whether the CRT is dark
  (idle) or lit (`terminal`) — see §3 "Power-on framing".
- Nothing on the PC itself ever falls to pure black — only the void around it is pure black.
  Bloom is scoped to LEDs only, not a general luminance-threshold pass (which would also bloom
  the key-lit beige and wash out the cream read). Tone mapping: AgX on the `Canvas` — verify it
  renders the plastic as cream rather than brown with a screenshot before calling it done.

## 4. State machine (zustand, `src/state/store.ts`)

```
mode: 'loading' | 'idle' | 'facing' | 'poweringOn' | 'booting' | 'terminal' | 'desktop'
    | 'opening' | 'open' | 'focus'
focusedPart: PartId | null
soundOn: boolean   // default false
```

Flow (both paths share the same first step out of `idle`):

```
idle ──(powerOn() or openUp())──> facing ──┬─(was powerOn)─> poweringOn ─> booting ─> terminal ──(startx)──> desktop
                                            └─(was openUp)──> opening ──────────────> open ──> focus
```

Every arrow reverses: `exit()`/`shutdown` from `terminal` **or `desktop`** plays the power-on
chain backward (dolly out, CRT cools, un-face) straight to `idle`; `back()` from `focus` returns
to `open`; "Close it up" (or `back()`/Esc from `open`) plays the case-opening chain backward (door
swings shut, thumbscrews spin back in, CRT/keyboard/mouse slide back, un-face) straight to `idle`.
`facing` remembers which path it was entered for (set alongside the mode, not inferred) so it
knows which chain to continue into once the rotation finishes.

`facing`, `poweringOn`, `booting`, and `opening` are **transient**: input is ignored and the
idle bob/sway/cursor-tilt stay paused for their entire duration, including during a reverse play.
`terminal`, `desktop`, `open`, and `focus` are **settled** interactive states. Transitions are
only triggered through store actions (`powerOn()`, `openUp()`, `focusPart(id)`, `openDesktop()`,
`back()`, `reset()`), and each action plays/reverses its GSAP timeline. Never drive mode from
inside components ad hoc.

**`desktop` (Phase 4, `startx`) is a deliberate exception to "every mode drives a 3D state":** it
renders as a full DOM overlay (`src/desktop/Desktop.tsx`) on top of the CRT view rather than a new
3D timeline. `useModeTransforms` (`modeTransforms.ts`) treats `desktop` exactly like `terminal` for
the `facing`/`power` targets — nothing reverses or keeps animating invisibly behind the overlay
while it's open; the PC is simply "still powered on and facing camera" underneath. A
draggable-window desktop with a chess board, minesweeper, and a shooter can't reasonably be drawn
into the canvas-texture terminal and UV-raycast for hit-testing the way the rest of the terminal
is (§5) — this is the same kind of escape hatch "plain text mode" already is, just permanent for
this mode rather than user-toggled. There is no dedicated "back to terminal" action: `exitTerminal`
(`exit`/`shutdown`, or the desktop's own Shut Down) is the only way out of `desktop`, same as a
real OS — reopening the Terminal app from the desktop continues the same ongoing `terminalStore`
session instead of leaving the mode.

## 5. Developer mode — the terminal (Phase 4: full command engine + ZhangirOS 98 desktop)

- **The terminal lives on the 3D CRT screen itself** (§3 "Power on path"), not a DOM overlay: a canvas texture (`useCrtTerminalTexture.ts`) is composited through the CRT shader and mapped onto the curved screen mesh, with a continuous camera move carrying the view in rather than a cut/cross-fade. Respect `prefers-reduced-motion` (no flicker) and offer the "plain text mode" toggle (`PlainTextTerminal.tsx`) as a full DOM terminal fallback for anyone who needs it (same command set, same data source). `startx` opens the desktop as a documented exception to this — see §4's `desktop` mode callout.
- **Rich-text line model** (`src/terminal/line.ts`): every line of output is a `Span[]` (`{ text, color? }`), not a plain string, so colour (themes, the neofetch logo, `ls` highlighting, the matrix/snake easter eggs) renders identically in the canvas CRT texture and the DOM renderers instead of each inventing its own markup. `TerminalView.tsx` is the shared DOM renderer (plain-text fallback **and** the desktop's Terminal app — reopening it from the desktop continues the same ongoing session rather than rebooting).
- **Command engine** (`src/terminal/terminalStore.ts` + `src/terminal/commands/*.ts`): a `Record<string, CommandHandler>` registry (`system.ts`, `fs.ts`, `easterEggs.ts`, content wrappers over `src/data/*` in `content.ts`), single source of truth for `help`/`man`/Tab-autocomplete in `commands/meta.ts` so a command can't be added without `help` listing it. A small fake filesystem (`fakeFs.ts`) backs `ls`/`cd`/`cat`/`pwd` over the same `src/data/*` content `open <project>` etc. already read — not a general VFS, just enough path/tree illusion for those four commands. Terminal colour themes (`themes.ts`, 6 options, persisted to `localStorage`) and the CRT on/off toggle are tracked alongside command/cwd state.
- Boot sequence (rendered into the same canvas texture and the DOM renderers, skippable by typing once booted): fake BIOS POST → `ZhangirOS 1.0 tty1` → auto-typed `login: guest` → MOTD → `neofetch` (the default first screen after login, per the `neofetch` entry below).
- Custom terminal component (not xterm.js) in `src/terminal/`, shared between the in-CRT canvas renderer and the plain-text DOM fallback so command logic lives once. Features: command history (↑/↓, also the `history` command), Tab autocomplete (command names, and path completion for `cd`/`cat`/`ls`/`open`), `Ctrl+L` clear, typed-out boot output. Input capture: a visually hidden, auto-focused `<textarea>` behind the CRT view (`TerminalInputCapture.tsx`); a visually-hidden `aria-live="polite"` DOM mirror of the output for screen readers.
- Commands (all content comes from `src/data/`):
  - `help` — list every command (plus a pointer to the easter eggs)
  - `whoami` — one-paragraph bio
  - `neofetch` — system-info facts (OS: ZhangirOS 1.0, Host: UBC Okanagan, Kernel: EE-2029, Uptime: since 2006, Shell: zsh, Languages, Location: Kelowna BC, Projects) on the **left**, the **ASCII logo** (see §6) in the **top-right** like a distro logo, a colour-block row at the end. Default first screen after login.
  - `ls [-a] [path]` / `ls projects [software|hardware]` — list files/projects (`-a` reveals the hidden `.secrets` file); `cd <path>`, `pwd`, `cat <file|project>` — the fake filesystem (`fakeFs.ts`)
  - `open <project>` or `cat <project>` — detailed view (role, dates, stack, bullets, links), reachable from any cwd
  - `clear` (also `Ctrl+L`), `history`, `man <command>`
  - `experience`, `research`, `skills`, `education`
  - `resume` — download PDF (`/public/Zhangir_Meirbek_Resume.pdf`)
  - `contact`, `github`, `linkedin` — print + open links
  - `credits` — third-party asset credits (§3/§8)
  - `theme <name>` — switch among 6 terminal colour themes (nod to JPod's 6 themes): green, amber, ice, synthwave, matrix, paper
  - `crt on|off` — toggle the CRT shader effect
  - `startx` (aliases `desktop`, `win`) — launch **ZhangirOS 98**, see below
  - `hardware` — exit to engineering mode (CRT powers off, the PC un-faces and the case opens into the interior view)
  - `exit` / `shutdown` — power off, back to the idle PC
  - Easter eggs (§3.5's full-fun list): `sudo hire-me`, `rm -rf /`, `coffee`/`make coffee`, `cowsay <msg>`, `fortune`, `ping recruiter`, `uptime`, `whois zhangir`, `git blame`, `konami` (prints the code; does not yet drive a real fan-speed effect on the 3D model — a future phase's hook), plus two **live** easter eggs with their own tick loop instead of a one-shot response (`liveMode` in `terminalStore.ts`, still rendered as the same `Line[]` model): `matrix` (a rain effect; any key exits) and `snake` (a real playable grid snake; arrow keys steer, `q`/Esc quits)
  - Unknown command → `command not found: x. Type 'help'.`

### ZhangirOS 98 — the desktop (`startx`)

An original, Win98-inspired desktop (98.css for window chrome — MIT, no Microsoft logos/names
anywhere; wallpaper, icons, and the "ZhangirOS 98" name are all original) opened by `startx` — see
§4's `desktop` mode callout for why it's a full DOM overlay rather than another 3D/canvas state.
Lives under `src/desktop/`:

- **Window manager** (`desktopStore.ts`): open windows keyed by id, each positioned absolutely and
  dragged by its own title bar (plain pointerdown/pointermove/pointerup — no DnD dependency needed
  for single-window dragging), with focus/z-order, minimize, and close.
- **Apps** (`src/desktop/appRegistry.tsx` is the single list the desktop icons, Start menu, and
  taskbar all read from):
  - **My Projects** — reads `src/data/projects.ts` directly (no new data).
  - **GitHub** — live `api.github.com/users/Jango1324/repos` fetch, cached in `localStorage` for
    an hour, falling back to a small static list (`src/data/githubFallback.ts`) on any failure.
  - **Résumé** — embeds the existing `/resume` route in an iframe rather than re-implementing it.
  - **Terminal** — the *same* ongoing `terminalStore` session as the CRT/plain-text terminal,
    rendered via the shared `TerminalView.tsx`.
  - **Recycle Bin** — static joke content, no real delete semantics (§3.5 "tone: full fun").
  - **Games folder** → 4 original mini-games, each its own window, each `<canvas>`-drawn or a plain
    DOM grid with original art (no borrowed sprites):
    - **Chess** (`games/chess/`) — `chess.js` for legal-move rules only; the evaluation and
      alpha-beta minimax search (`engine.ts`, 2-ply, material + a small centre-control bonus) are
      hand-written. Explicitly not Stockfish or any WASM engine — a fun, beatable opponent.
    - **Mines** (`games/mines/`) — an original Minesweeper clone (flood-fill reveal, flags, mine
      counter).
    - **Chomp** (`games/chomp/`) — an original maze game, not a Pac-Man reskin: a freshly
      randomized-DFS-generated maze every game, pellets, 1–2 greedy-chase "hunters".
    - **Space Raiders** (`games/spaceRaiders/`) — an original fixed-shooter: player ship, descending
      enemy rows, shoot to clear, waves.
- **Shut Down** is the desktop's only way out (no separate "back to terminal" button — reopening
  the Terminal app continues the same shell instead): a brief CRT-off fade, then the same
  `exit()`/`terminalStore.reset()` path as `exit`/`shutdown` from the terminal itself, landing back
  on the idle PC.

## 6. ASCII logo + 8-bit portrait

- **ASCII logo (Phase 4, `neofetch`)**: `scripts/ascii-logo.mjs` (Node + `sharp`, devDependency
  only — never shipped to the client) reads `assets-src/me.png` (or `.jpg`/`.jpeg`), finds the
  bounding box of its actual mark (not a literal face in this asset — see the script's own
  comment — but the same "crop to the subject, not the margin" intent), resizes to 36×18
  characters, maps per-cell brightness to the ramp `" .:-=+*#%@"` (inverted, since the source is
  dark-ink-on-light: ink becomes the densest characters, background collapses to blank space so it
  blends with the terminal's own black background), and colours the brightest ~15% of cells cyan
  against phosphor green for the rest. Writes `src/data/asciiLogo.ts` (committed, generated —
  re-run `npm run logo` after replacing the source image). Composed into the `neofetch` output
  top-right of the system-info block — see §5.
- **8-bit portrait (separate, still a future pass)**: source photo `assets-src/me.png` (or `.jpg`
  — the script accepts either, preferring `.png` if both exist; front-facing, plain background).
  `scripts/pixelate.mjs` (Node + sharp, not yet built): crop to face square → resize to 48×48
  (configurable) with nearest neighbour → quantize to a 16-colour palette → write
  `public/avatar/me-48.png` plus a 2×/8× upscaled version, plus a JSON of pixel colours so the
  terminal can render it as a CSS grid/canvas with a "drawing in" scanline animation. Until built,
  no command references it — `neofetch` uses the ASCII logo above instead. Render with
  `image-rendering: pixelated` once it exists.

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
- **Mode transitions** (facing, power-on dolly, case-open/close — §3): every rotation/dolly/door-swing collapses to a short cross-fade under `prefers-reduced-motion` instead of playing the full tween; the interior view simply appears already open. Ignore input for a transition's whole duration, forward or reverse (§4).

## 9. Repo layout

```
src/
  app/            App.tsx, routes, layout, overlay UI (buttons, mode switch, sound toggle, skip link),
                  DotMatrixWordmark.tsx, dotMatrixFont.ts
  state/          store.ts
  data/           profile.ts, projects.ts, experience.ts, skills.ts, credits.ts
  scene/          Scene.tsx, Void.tsx, Lighting.tsx, CameraRig.tsx, IntroCamera.ts
    pc/           PC.tsx, Tower.tsx, SidePanel.tsx, Thumbscrews.tsx, CRT.tsx, Keyboard.tsx,
                  Mouse.tsx, Webcam.tsx, Hotspot.tsx, Hotspot.module.css, constants.ts
    parts/        SoundCard.tsx, HeatsinkFan.tsx, Motherboard.tsx, Psu.tsx, Ram.tsx, Hdd.tsx,
                  CdromDrive.tsx, FloppyDrive.tsx, Gpu.tsx, RibbonCables.tsx, Hotspot.tsx
    timelines/    powerOn.ts, openUp.ts, focus.ts
  terminal/       terminalStore.ts, line.ts, themes.ts, fakeFs.ts, liveModes.ts, TerminalView.tsx,
                  useCrtTerminalTexture.ts, PlainTextTerminal.tsx, TerminalInputCapture.tsx,
                  commands/ (types.ts, meta.ts, system.ts, fs.ts, easterEggs.ts, content.ts, index.ts)
  desktop/        ZhangirOS 98 (Phase 4, `startx` — §4/§5) — desktopStore.ts, Desktop.tsx,
                  Window.tsx, Taskbar.tsx, StartMenu.tsx, DesktopIcon.tsx, appRegistry.tsx,
                  icons/Icons.tsx, apps/ (MyProjects, GithubApp, ResumeApp, TerminalApp,
                  RecycleBin, GamesFolder), games/ (chess/{engine.ts,ChessGame.tsx},
                  mines/MinesGame.tsx, chomp/{maze.ts,ChompGame.tsx},
                  spaceRaiders/SpaceRaidersGame.tsx)
  panels/         ProjectPanel.tsx
  pages/          ResumePage.tsx
  fallback/       Lite.tsx
scripts/          ascii-logo.mjs (Phase 4, `npm run logo` — §6), pixelate.mjs (not yet built — §6)
assets-src/       (raw inputs, not shipped)
public/           avatar/, projects/, resume pdf, og.png, favicon
docs/             model-shortlist.md (CC0/CC-BY scouting notes, not yet integrated — CLAUDE.md §3)
```

## 10. Working rules for Claude Code

- Work in the phases given by Zhangir; don't jump ahead. Use plan mode for each phase, show the plan, then implement.
- Small, reviewable commits with conventional messages (`feat(scene): …`). One phase ≈ one PR/branch if asked.
- After each phase: run `npm run build`, `npm run lint`, start `npm run dev`, and list exactly what to check in the browser.
- Prefer clarity over cleverness; comment the non-obvious 3D math and timeline ordering.
- Don't add heavy deps without asking (budget: initial JS < 350 KB gz excluding three chunk).
- Never invent résumé facts. If content is missing, use an obvious `TODO:` placeholder and list it at the end of the phase.