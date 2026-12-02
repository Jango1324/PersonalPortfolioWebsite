# Build Playbook: prompts to paste into Claude Code

How to use this:
1. Create an empty GitHub repo (e.g. `Jango1324/laptop-portfolio`), clone it, and `cd` into it.
2. Drop `CLAUDE.md` into the repo root. Put your photo at `assets-src/me.jpg` and your résumé PDF at `public/Zhangir_Meirbek_Resume.pdf`.
3. Run `claude` in that folder.
4. Paste **one phase at a time**. For each phase, press **Shift+Tab** to switch to plan mode first, read the plan, then approve.
5. After each phase: check the result in the browser, then `/commit` (or ask "commit this phase"), then run `/clear` before the next phase so the context stays clean. CLAUDE.md re-loads automatically.

If something looks off, don't move to the next phase. Describe what you see, or paste a screenshot, and let it fix the problem first.

---

## Phase 0: Scaffold

```
Read CLAUDE.md fully. Scaffold the project exactly per §2 and §9:
Vite + React + TS (strict), ESLint + Prettier, react-router with "/" and "/resume",
zustand store skeleton from §4 with typed actions (no animations yet),
and all content from §7 as typed data in src/data/. Add the overlay UI shell:
"Skip → plain résumé" link, sound toggle (no audio yet), and placeholder buttons
"Power on" / "Open it up" that call the store actions and print the mode.
Set up the §3.5 design tokens (theme.css + theme.ts) and the self-hosted fonts.
Add a .gitignore, README with dev/build/deploy steps, and npm scripts that work on Windows.
Finish by running build + lint, and tell me what to check.
```

## Phase 1: /resume page first (ships value immediately)

```
Build src/pages/ResumePage.tsx from src/data only: clean, fast, accessible,
print-friendly (print CSS), dark/light aware. Sections: header with contact links,
experience, research, projects (split "Software" / "Hardware & Engineering"),
skills, education, certifications, download PDF button. Add per-route meta tags + OG tags.
Target Lighthouse ≥95. Then help me deploy to Vercel (vercel.json with SPA rewrites)
so I have a live URL from day one.
```

## Phase 2: The 3D scene and the closed laptop

```
Implement §3's scene, still closed-laptop only: Scene.tsx (lazy-loaded), the night
workbench with its low-poly props (§3), lamp key light with soft shadows, dim cool fill,
CameraRig with gentle mouse parallax. Build the 90s beige brick laptop procedurally in
src/scene/laptop/ as separate named groups: Base, Lid (pivoting on a real hinge axis),
Keyboard, Screen (dark, emissive-ready), red trackpoint, power button + green LED,
4–6 Screws on the underside, BottomPanel, and the stickers. Use the §3.5 palette tokens
from theme.ts, and wire up the hover one-liners on the props. BIOS-style loading screen using useProgress.
DPR clamp. Don't animate anything except the idle LED blink yet. Show me screenshots-worthy
framing at 1440×900 and 390×844.
```

## Phase 3: "Power on" → boot → terminal

```
Implement the powerOn timeline (src/scene/timelines/powerOn.ts) with GSAP:
power button press → front-panel HDD LED flickers → fan spins up → the CRT warms up
(a white dot expands into a full raster) → BootScreen (BIOS POST, ZHANGIR-OS v1.0,
memory count, login: guest) rendered onto the CRT → camera dolly into the CRT →
cross-fade to a full-viewport DOM terminal (§5). Any key skips the boot. Input is
locked during transitions. The `exit` command must play the timeline in reverse
cleanly (CRT raster collapses back to a dot, fan spins down). Use a stub Terminal
for now that only supports `help` and `exit`.
```

## Phase 4: The terminal itself

```
Build the full terminal from §5: all commands, data-driven from src/data,
history (↑/↓), Tab autocomplete, Ctrl+L, clickable suggestions, 6 themes via `theme`,
CRT effects in CSS with prefers-reduced-motion respected, links that open in new tabs.
`open <project>` should render a nicely formatted card (role, dates, stack chips,
bullets, links). First screen after login = neofetch with a placeholder avatar.
Write unit tests (vitest) for the command parser and autocomplete.
```

## Phase 5: 8-bit portrait

```
Implement scripts/pixelate.mjs per §6 using sharp (npm run avatar).
Input assets-src/me.jpg → face-cropped square → 48×48 nearest-neighbour →
16-colour quantized palette → public/avatar/me-48.png, me-384.png, and me-48.json.
Then build terminal/Avatar.tsx that renders the JSON pixels with a row-by-row
"drawing in" animation (instant if reduced motion), used in neofetch.
Give me CLI flags for size and palette count so I can tune the look, and
generate 3 variants (32px/12 colours, 48px/16, 64px/24) for me to pick from.
```

## Phase 6: "Open it up" → orbit → unscrew → teardown

```
Implement the openUp timeline: camera orbits from the hero angle to the tower's left
side (mode 'orbiting'), 2–3 thumbscrews at the back spin out (staggered) and drop with
a little physics-y bounce, the side panel slides back and lifts away, revealing
internals. Build the parts in src/scene/parts/ per the §3 table (sound card + internal
speaker, CPU heatsink + fan, motherboard, PSU, RAM) with their idle details, plus the
non-interactive set dressing (HDD, CD-ROM, floppy drive, GPU, IDE ribbon cables). The
webcam clipped on the CRT (Pedestrian Detection) is already visible before this
timeline runs — wire its hotspot here rather than building a new mesh.
Hotspot.tsx: hover = outline + floating label; click = focusPart(id) eases the
camera to that part and opens panels/ProjectPanel.tsx (slide-in, media, stack, bullets,
links, prev/next). Keyboard: Tab cycles parts, Enter opens, Esc backs out.
Limited OrbitControls only in teardown. Add a "Reassemble" button (reverse timeline)
and a "Power on instead" shortcut. The `hardware` terminal command should get here too.
```

## Phase 7: Fallback, performance, polish

```
1) Lite mode (src/fallback/Lite.tsx) per §8: for no-WebGL, reduced motion, or
   small touch screens; offer a "Try 3D anyway" toggle. Terminal works fully;
   engineering becomes an illustrated component grid using the same data.
2) Performance: frameloop="demand" in terminal mode and hidden tabs, check bundle
   sizes against the budget, code-split the terminal and scene, compress textures.
3) Polish: tiny optional sounds (click, fan whirr, boot chime, screw ping) behind
   the toggle, a subtle postprocessing bloom on screen/LEDs, cursor changes on hover,
   a first-visit hint ("press the power button… or grab the screwdriver").
Report Lighthouse numbers for / and /resume before and after.
```

## Phase 8: Ship

```
Final QA pass: test every command, every part, every transition forward and back,
rapid double-clicks during transitions, resize mid-animation, Chrome/Firefox/Safari,
mobile. Fix issues. Add OG image (render of the laptop), favicon (pixel avatar),
404 page in terminal style, and Vercel Analytics. Update README with screenshots
and an architecture section. Then give me a checklist of every TODO placeholder
still in the content.
```

---

## Useful one-liners during the build

- "Show me the current state machine as a diagram and list any transition that can get stuck."
- "The lid animation feels floaty. Make it heavier: faster start, firmer settle, 0.9s total."
- "Review this phase as a senior engineer: bugs, perf, accessibility. Then fix the top 5."
- "Make a branch for this phase and open a PR with a summary." (needs `gh` CLI logged in)

## Content you still need to gather

- [ ] Front-facing photo → `assets-src/me.jpg` (plain background, good light)
- [ ] Project media: JPod demo video/photos, pedestrian-detection prototype photo or clip, Bell 407 CAD renders (export from SolidWorks), robot photos from FIRST Global, Mentoria Hub screenshot
- [ ] Links: JPod GitHub + demo, Mentoria Hub GitHub/live URL, banking recommender repo (if public)
- [ ] Your final ImmunoLab dates (your two résumés disagree, see below)
- [ ] Domain name (optional; e.g. zhangir.dev) to connect in Vercel