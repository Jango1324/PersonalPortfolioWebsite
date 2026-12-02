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
Phase 2e-A already built the real facing rotation, the power-LED/HDD-LED/degauss/CRT-warm-up
beats, the continuous camera move into the CRT, and the full in-screen rendering pipeline
(canvas texture -> CRT shader -> curved screen mesh, hidden-textarea input, aria-live
mirror, UV-raycast link clicks, plain-text-mode fallback — src/scene/timelines/powerOn.ts,
src/terminal/CrtTerminalTexture.tsx, states 'facing' -> 'poweringOn' -> 'booting' ->
'terminal'). This phase fills in the actual content drawn into that canvas, it doesn't
rebuild the rendering/input pipeline: replace the placeholder boot text with the real
sequence (fake BIOS POST, "ZHANGIR-OS v1.0", memory check counting up, "login: guest"),
any key skips it, then hand off to the full terminal from §5. `exit` must still reverse
the whole Phase 2e-A chain cleanly (screen collapses line -> dot -> off, camera pulls back
continuously, PC un-faces, idle motion resumes) — don't regress that. Terminal starts with
just `help`/`exit`/`neofetch`; Phase 4 builds the rest of the command set.
```

## Phase 4: The terminal itself

```
Build the full terminal from §5 on top of Phase 2e-A's rendering pipeline: all commands,
data-driven from src/data, history (↑/↓), Tab autocomplete, Ctrl+L, clickable suggestions
(UV-raycast hit-tested on the CRT mesh; real DOM links in plain-text mode), 6 themes via
`theme` (drawn into the same canvas texture, or swapped CSS variables in plain-text mode).
`open <project>` should render a nicely formatted card (role, dates, stack chips, bullets,
links) at a size legible on the CRT's canvas resolution. First screen after login =
neofetch with a placeholder avatar. Command parsing/history/autocomplete logic must be
shared between the in-CRT renderer and the plain-text DOM fallback, not duplicated. Write
unit tests (vitest) for the command parser and autocomplete.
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

## Phase 6: "Open it up" teardown polish

```
Phase 2e-A already built the real openUp timeline (src/scene/timelines/openUp.ts, states
'facing' -> 'exploding' -> 'exploded' -> 'focus'): facing rotation, CRT/keyboard/mouse
sliding away, the webcam joining the tower, the radial CAD-style explode around the
motherboard with no default labels, hover-only CAD callouts (component name, project
title, leader line, dimming every other part), click/drag-orbit/Esc/touch-double-tap, and
"Reassemble" reversing the whole chain back to 'idle'. This phase is polish and content,
not a rebuild: panels/ProjectPanel.tsx gets its real slide-in UI (media, stack, bullets,
links, prev/next — Phase 2e-A's version is a content stub); add a "Power on instead"
shortcut from the exploded view; wire the `hardware` terminal command to trigger the same
openUp chain; check docs/model-shortlist.md (Phase 2e-A scouting notes) and decide
per-part whether to swap any procedural mesh for a CC0/CC-BY model now that real project
media exists, recording the swap in src/data/credits.ts per CLAUDE.md §3 if so; tune the
per-part explode spacing/callout readability; double-check the drag-orbit's spring-back
and the Tab/Enter/Esc keyboard path still all work with the real panel in place.
```

## Phase 7: Fallback, performance, polish

```
1) Lite mode (src/fallback/Lite.tsx) per §8: for no-WebGL, reduced motion, or
   small touch screens; offer a "Try 3D anyway" toggle. Render it as the PC on a
   plain dark background (no void staging needed at this tier) with a static
   version of the hero framing. Terminal works fully; engineering becomes an
   illustrated component grid using the same data.
2) Performance: frameloop="demand" in terminal mode and hidden tabs, hold to the
   §3 void budget (<120 draw calls, ≥60fps at DPR 1.5), check bundle sizes against
   the budget, code-split the terminal and scene, compress textures.
3) Polish: tiny optional sounds (click, fan whirr, boot chime, screw ping) behind
   the toggle, tune the existing bloom/vignette/grain postprocessing stack from
   Phase 2c, cursor changes on hover, a first-visit hint ("press the power
   button… or grab the screwdriver").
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