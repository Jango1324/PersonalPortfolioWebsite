# Model shortlist — late-90s PC hardware (Phase 2e-A, scouting only)

This is a **scouting document, not an integration decision.** CLAUDE.md §3 allows CC0 and
CC-BY 3.0/4.0 assets only — never NC, ND, SA, "editorial", or unclear licences, and every
external asset gets a `src/data/credits.ts` entry before it's used. Nothing here has been
downloaded, inspected for real mesh topology/animatability, or wired into the scene. The
procedural versions already in `src/scene/pc/` and `src/scene/parts/` stay the source of truth
until a specific candidate below is actually fetched, verified, and swapped in through that
process.

**Search method caveat:** this pass used web search only (no direct page fetch/render), so
exact licence *version* (3.0 vs 4.0), triangle count, texture resolution, and download format
are often only what the search result's own blurb states — anything not stated is marked
**unverified — needs manual check** rather than guessed. Nothing below should be treated as
confirmed until someone opens the actual Sketchfab page and checks the download panel.

---

## AT/ATX motherboard with ISA + PCI slots

| URL | Author | Licence | Triangles | Textures | Formats | Note |
|---|---|---|---|---|---|---|
| [Low-poly Motherboard](https://sketchfab.com/3d-models/low-poly-motherboard-0a39aedb27db45a2a1d8cc4afb748706) | emalexer | CC-BY (version unverified) | unverified | unverified | unverified | LGA1700 socket + modern PCIe slots per the listing — too modern, not ISA-era |
| [Simplified ATX-Based Motherboard](https://sketchfab.com/3d-models/simplified-atx-based-motherboard-695987501da04bcea736de685c923f89) | 3c0 (@enwiico) | CC-BY (version unverified) | unverified | unverified | unverified | Generic/simplified ATX layout, era unclear |
| [Motherboards](https://sketchfab.com/3d-models/motherboards-1f048989362d402d80302e2f87e3580e) | Vivien Deroche | CC-BY (version unverified) | unverified | unverified | unverified | 3,157 downloads per listing; era not stated |

No listing surfaced that explicitly advertises ISA slots (ISA was already being phased out by
the late 90s, so this isn't surprising — most "retro motherboard" results skew modern/generic
instead). None confirmed as period-authentic.

**Pick: none — stay procedural.** Nothing found that's both licence-clean and visibly ISA-era;
re-check if a future pass can browse Sketchfab's category/licence filters directly instead of
search snippets.

---

## Pentium II slot-1 CPU or Socket 7 CPU + small heatsink/fan

| URL | Author | Licence | Triangles | Textures | Formats | Note |
|---|---|---|---|---|---|---|
| [CPU cooler Single fan](https://sketchfab.com/3d-models/cpu-cooler-single-fan-5e6dcd0b408141989e0b89422480ec76) | TboneSteak | CC-BY (version unverified) | unverified | unverified | unverified | Generic modern-looking cooler, not period |
| [NH-P1 Passive CPU Cooler](https://sketchfab.com/3d-models/nh-p1-passive-cpu-cooler-b287b18c8c0b4c7eb5fc707af72a6de8) | anachro19 | CC-BY (version unverified) | unverified | unverified | unverified | Modern Noctua cooler — explicitly wrong era |
| [(Free) AMD Wraith Stealth CPU Cooler](https://sketchfab.com/3d-models/free-amd-wraith-stealth-cpu-cooler-ff1e128c191c4f808e60e7a7a523c9cc) | PolyDavid | CC-BY (version unverified) | unverified | unverified | unverified | Modern AMD stock cooler, wrong era, modeled 2024 |

No slot-1/Socket-7-era small heatsink+fan turned up at all — every result was a modern cooler
(Noctua, AMD Wraith) that would read as an anachronism next to a beige 90s tower.

**Pick: none — stay procedural.** This is exactly the kind of small, period-specific part where
the existing procedural `HeatsinkFan.tsx` is already a better fit than anything found.

---

## SDRAM memory sticks (DIMMs)

| URL | Author | Licence | Triangles | Textures | Formats | Note |
|---|---|---|---|---|---|---|
| [RAM Stick](https://sketchfab.com/3d-models/ram-stick-fbc7246466cd43a09b39e7800db69808) | Dmitry Karpenko | CC-BY (version unverified) | unverified | unverified | unverified | Generic RAM stick, generation not specified in listing |
| [Random Access Memory - RAM Stick - PC](https://sketchfab.com/3d-models/random-access-memory-ram-stick-pc-ab2b1c25c31b44c1a757911734bdf942) | Diego G. | CC-BY (version unverified) | unverified | unverified | unverified | Generic, generation unclear |
| [random access memory](https://sketchfab.com/3d-models/random-access-memory-b95a4a106326440091517251acfa1c20) | ARComputerFundamentals | CC-BY (version unverified) | unverified | unverified | unverified | Educational-asset style; generation unclear |

Most other results were explicitly DDR3/DDR4/DDR5/RGB modules (wrong era, visually wrong —
modern RAM doesn't look like a 168-pin SDRAM DIMM). None of the three above confirm SDRAM-era
proportions (no heatspreader, shorter notch count) from the listing text alone.

**Pick: none confirmed — stay procedural**, but flag the two generic "RAM Stick" listings above
for a manual look if this category is revisited; a plain unbranded stick might be close enough
to reskin even if it wasn't explicitly built as period SDRAM.

---

## ISA sound card

| URL | Author | Licence | Triangles | Textures | Formats | Note |
|---|---|---|---|---|---|---|
| [Ghetto Sound blaster](https://sketchfab.com/3d-models/ghetto-sound-blaster-c583e0edcabf4dfd9f4fed8c16e97153) | shaderbytes | CC-BY (version unverified) | unverified | unverified | unverified | Name suggests a Sound Blaster-style card; authenticity/era unverified from listing alone |

No USB/modern sound card results are relevant at all (rejected on sight, not listed). Only one
plausible candidate surfaced and it needs an actual look at the model before trusting it.

**Pick: none confirmed — stay procedural.** Worth a manual check of "Ghetto Sound blaster" in a
future pass, but not enough to call it a pick yet.

---

## Beige ATX power supply (PSU)

| URL | Author | Licence | Triangles | Textures | Formats | Note |
|---|---|---|---|---|---|---|
| [PSU Power Supply Unit](https://sketchfab.com/3d-models/psu-power-supply-unit-69ccd1be3a77497cb2acc9e39e7c52b3) | Groovex | CC-BY (version unverified) | unverified | unverified | unverified | 2,484 downloads per listing; colour/era not stated |
| [PSU](https://sketchfab.com/3d-models/psu-26fead1e09ae41c08d8596aea24dcad6) | TymonG | CC-BY (version unverified) | unverified | unverified | unverified | "Low poly computer power supply unit" per listing; generic |
| [Power Supply - Basic](https://sketchfab.com/3d-models/power-supply-basic-02db33d66a784c82a6202a3ec6850498) | Up1x | CC-BY (version unverified) | unverified | unverified | unverified | Generic "basic" PSU, likely modern black finish by default |

None of the search blurbs confirm a beige/cream shell specifically — most generic "PSU" models
on Sketchfab trend toward modern black ATX units. Would need to open each page and look at the
actual render to confirm colour/era before shortlisting further.

**Pick: none confirmed — stay procedural.** The existing `Psu.tsx` is already built to the
beige/cream palette this project needs; nothing found clearly beats it without manual
verification.

---

## IDE hard drive

| URL | Author | Licence | Triangles | Textures | Formats | Note |
|---|---|---|---|---|---|---|
| [Simple HDD](https://sketchfab.com/3d-models/simple-hdd-9a7e013e8c4548e9915b27f0f1da487c) | jaahoseoeooe | CC-BY (version unverified) | unverified | unverified | unverified | Generic "simple" HDD, era/connector not stated |
| [Hard Drive (Concept art)](https://sketchfab.com/3d-models/hard-drive-concept-art-4a252932ee2f416ca3b24cec9b640335) | krilov.aleksandr | CC-BY (version unverified) | unverified | unverified | unverified | Labelled "concept art" — may be stylized rather than realistic |

**Pick: none confirmed — stay procedural.** "Simple HDD" is the more plausible of the two but
needs a manual look (IDE vs SATA connector, 3.5" proportions) before it's usable.

---

## CD-ROM drive (5.25" beige)

| URL | Author | Licence | Triangles | Textures | Formats | Note |
|---|---|---|---|---|---|---|
| [CD/DVD Drive](https://sketchfab.com/3d-models/cddvd-drive-1ccab191f993433e84e3fd66778a7708) | risenshine092 | CC-BY (version unverified) | unverified | unverified | unverified | Listing explicitly says "standard IDE CD/DVD Drive for a Desktop PC with a 4-pin legacy power connector" — the most period-plausible connector match found in this whole pass |

**Pick: worth a manual follow-up.** This is the single strongest lead in the entire shortlist —
the listing's own description matches 90s IDE optical-drive hardware almost exactly. Still
needs the actual page opened to confirm licence version, beige colouring (vs. generic grey/
black), triangle count, and whether the tray/bezel can be separated as its own mesh the way
CLAUDE.md §3 would require for an animated part. Do not integrate without that check.

---

## 3.5" floppy disk drive

Multiple results, but nearly all are the floppy **disk** (the removable media) rather than the
**drive** (the internal mechanism) — a meaningfully different part for this project, since the
scene needs the drive bay hardware, not the diskette.

| URL | Author | Licence | Note |
|---|---|---|---|
| [Floppy Disk 3.5"](https://sketchfab.com/3d-models/floppy-disk-35-4a7138b7a3054d83ab47eedd89d9952e) | Kyan0s | CC-BY (version unverified) | This is the disk, not the drive |
| [Verbatim Floppy Disk 3.5"](https://sketchfab.com/3d-models/verbatim-floppy-disk-35-f055312452cb4b5f87898a9beb312cbe) | bobbycactus | CC-BY (version unverified) | Disk, not drive; also uses a real brand name ("Verbatim") — would need the brand stripped/re-skinned to satisfy CLAUDE.md's no-real-brand rule even if otherwise usable |
| [3.5" High Density Floppy Disk \| FREE VERSION](https://sketchfab.com/3d-models/35-high-density-floppy-disk-free-version-daaf642dbd084517a371b3ba03453a5f) | unstated | **REJECTED — CC-BY-NC** per search result | Non-commercial clause disqualifies it outright regardless of fit |
| [Under Desk 3.5" Drive Bay](https://sketchfab.com/3d-models/under-desk-35-drive-bay-5bb96443db45484cab31bfd28245d15c) | batcack | CC-BY (version unverified) | A drive-bay *mount*, not the drive mechanism itself — adjacent but not a match |

**Pick: none — stay procedural.** No actual internal floppy drive mechanism surfaced under a
usable licence; the existing `FloppyDrive.tsx` stays the only option. The Verbatim-branded disk
is flagged specifically because even a CC-BY asset carrying a real trademarked brand name would
need the branding removed before it could ever satisfy CLAUDE.md §3's "no real brand
logos/trademarks" rule.

---

## AGP graphics card (90s era)

| URL | Author | Licence | Triangles | Textures | Formats | Note |
|---|---|---|---|---|---|---|
| [Old video card](https://sketchfab.com/3d-models/old-video-card-fcc60be6a5564e47b1337639d9399b52) | Ninma (@Ritis) | CC-BY (version unverified) | unverified | unverified | unverified | Listing describes it as an old ATI card captured via photogrammetry and tagged "AGP" — the clearest AGP-specific hit in this pass |

**Pick: worth a manual follow-up**, same caveat as the CD-ROM drive above — a photogrammetry
scan could easily land in the hundreds-of-thousands-of-triangles range (CLAUDE.md §3's ~200k
hero budget is for the *whole* PC, not one card), so triangle count must be checked before this
goes anywhere near a pick.

---

## IDE ribbon cable

No standalone IDE ribbon cable listing surfaced; only a generic "ribbon-cable" tag page and
unrelated cable models (banana-plug test leads, a cable car, generic "PC cable" models with no
IDE-specific detail).

**Pick: none — stay procedural.** This is also the cheapest part to keep procedural: a flat
multi-wire ribbon with a twist is simple geometry, and `RibbonCables.tsx` already exists.

---

## 1990s-style webcam

| URL | Author | Licence | Triangles | Textures | Formats | Note |
|---|---|---|---|---|---|---|
| [Avatar Webcam - Office - CC0 Asset Pack](https://sketchfab.com/models/11ec6a9952044d2c84c15f56959e470e/embed) | Polygonal Mind | **CC0** | unverified | unverified | unverified | Part of a stylized "asset pack" — likely a simplified/cartoon webcam icon rather than a realistic period prop; needs a visual check |
| [Avatar Webcam - Launchpad - CC0 Asset Pack](https://sketchfab.com/3d-models/avatar-webcam-launchpad-cc0-asset-pack-34636f9720a84ecf8d3a83e80a70d641) | Polygonal Mind (@polygonalmind) | **CC0** | unverified | unverified | unverified | Same pack family as above, same caveat |

**Pick: none confirmed.** Both are CC0 (the best possible licence), but "asset pack" + "avatar"
language strongly suggests a stylized low-detail prop built for UI/avatar contexts, not a
realistic late-90s USB webcam. The existing procedural `Webcam.tsx` is already built to the
project's actual look; only worth revisiting if a direct look at the pack shows it's more
realistic than the name implies.

---

## 15" CRT monitor (PC, beige — not a TV)

| URL | Author | Licence | Triangles | Textures | Formats | Note |
|---|---|---|---|---|---|---|
| [Viewsonic 15 1546 CRT Monitor](https://sketchfab.com/3d-models/viewsonic-15-1546-crt-monitor-f42b0f44d8aa411b8ad6990d13841495) | Moomo0802 (@thing2x22) | CC-BY (version unverified) | unverified | unverified | unverified | Named after a real ViewSonic 15" PC monitor model — the strongest lead in this category; real product branding on the model would need checking/removing per CLAUDE.md's no-real-brand rule even if the geometry itself is great |
| [CRT Monitor](https://sketchfab.com/3d-models/crt-monitor-38cb8c4a7ad44611a0dd3da65d977580) | SGAstudio | CC-BY (version unverified) | unverified | unverified | unverified | Listing says "based off the Compaq S720" — another real-PC-monitor reference, same branding caveat |
| [CRT Computer Monitor](https://sketchfab.com/3d-models/crt-computer-monitor-f2ff0013f86e4cd0a2aee183a23bdfee) | fizyman | CC-BY (version unverified) | unverified | unverified | unverified | Listing explicitly calls it "low poly retro" and "game ready" — promising budget-wise, era/colour unconfirmed |

This is the one category where the search genuinely surfaced monitor-shaped, PC-specific (not
TV) results, unlike the two rounds of searching documented in README.md that only found CC0 CRT
*televisions* on Poly Haven. Two of the three strongest hits are explicitly modelled after real
products (ViewSonic, Compaq) — even under a clean CC-BY licence, that's real brand geometry
(badges, port layouts) that would need de-branding before it could satisfy CLAUDE.md §3's "never
reproduce real brand logos/trademarks" rule, which is extra re-work on top of the usual
separable-mesh check (CRT.tsx's knobs/stand/bezel need to stay distinct if anything here were
ever split apart for the same reasons the tower must).

**Pick: worth a manual follow-up**, specifically the "CRT Computer Monitor" by fizyman since it
doesn't carry a real-brand name in its own listing — check that one first before the two
branded references.

---

## Beige keyboard (90s style)

| URL | Author | Licence | Triangles | Textures | Formats | Note |
|---|---|---|---|---|---|---|
| [Vintage Computer Terminal Keyboard](https://sketchfab.com/3d-models/vintage-computer-terminal-keyboard-844317d905af410da4fa6e321bc4d01b) | FrancescoMilanese | CC-BY (version unverified) | unverified | unverified | unverified | Listing explicitly describes it as beige with 1980s styling — close era, needs a look to confirm it doesn't read too old (terminal-style vs. a standard 101-key PC board) |
| [IBM Model F 122 Vintage Keyboard](https://sketchfab.com/3d-models/ibm-model-f-122-vintage-keyboard-754cb888ffe84773b7224b025ac419c2) | snacksthecat | CC-BY (version unverified) | unverified | unverified | unverified | A real, famous, named IBM product — same real-brand/real-product caveat as the CRT monitors above; also Model F predates the project's late-90s setting by about a decade |
| [Retro Keyboard](https://sketchfab.com/3d-models/retro-keyboard-419cadde3c6e4909bd333366b4307de5) | ville.eriksen | CC-BY (version unverified) | unverified | unverified | unverified | Generic "retro keyboard," era/colour unconfirmed from listing |

**Pick: worth a manual follow-up** on the Vintage Computer Terminal Keyboard — closest era match
without a real-brand problem — but CLAUDE.md §3 also specifically wants sculpted keycap legends
via a canvas/atlas texture, function row, numpad, and LED indicators; a downloaded keyboard mesh
would need all of that already present and separable, which search snippets can't confirm.

---

## Ball mouse (not optical)

| URL | Author | Licence | Triangles | Textures | Formats | Note |
|---|---|---|---|---|---|---|
| [Lowpoly Trackball Mouse](https://sketchfab.com/3d-models/lowpoly-trackball-mouse-31c3de4bd6204b81b1bd4228405ba806) | sleepyjoshua | CC-BY (version unverified) | unverified | unverified | unverified | A trackball mouse (ball on top, stationary body) is a different device from a ball mouse (ball underneath, mouse moves) — likely the wrong hardware despite the name match |
| [Macintosh Mouse](https://sketchfab.com/3d-models/macintosh-mouse-a37ff50ef0f94fae9f1dc20b1f2f5b5f) | cloud (@cloudstormchnl) | CC-BY (version unverified) | unverified | unverified | unverified | Real, named Apple product — same real-brand caveat as above; original Mac mouse was beige and did use a ball, but its puck shape doesn't match a standard PC ball mouse silhouette |

**Pick: none confirmed — stay procedural.** Neither candidate is a clean match: one is likely
the wrong device category (trackball vs. ball mouse), the other is a distinctly-shaped named
product. The existing procedural `Mouse.tsx` already matches the brief's generic beige PC mouse
shape without either problem.

---

## Beige mid-tower PC case

| URL | Author | Licence | Triangles | Textures | Formats | Note |
|---|---|---|---|---|---|---|
| [90 computer case atx](https://sketchfab.com/3d-models/90-computer-case-atx-27da8f6556e2499896c0957fcad02a78) | Moomo0802 (@thing2x22) | CC-BY (version unverified) | unverified | unverified | unverified | Listing explicitly describes it as "a basic 90s style atx case" — best era match found for this category |
| [Old Computer Tower-01](https://sketchfab.com/3d-models/old-computer-tower-01-e274624ab21b4e63a65709ed30e387b2) | SketchyBot | CC-BY (version unverified) | unverified | unverified | unverified | Already flagged in an earlier project pass (see README.md Credits section) — couldn't verify mesh separability then, same caveat now |
| [Aero PC case](https://sketchfab.com/3d-models/aero-pc-case-29bd85b9201e455fbb4d0338fa9a2667) | Red Kaiser | **REJECTED — CC-BY-NonCommercial** per search result | — | — | — | Y2K-aesthetic case, disqualified by its licence regardless of look |

**Pick: none — stay procedural, per CLAUDE.md §3's explicit rule anyway** ("the tower stays
procedural regardless... a monolithic downloaded mesh can't be used even under an allowed
licence" — its side panel, thumbscrews, power button, LEDs and internals must be separate named
meshes for the explode/teardown sequence). "90 computer case atx" is the best-looking era match
if that rule is ever revisited, but the rule itself already settles this category.

---

## Poly Haven and Kenney.nl

Not re-searched this pass — two earlier rounds of searching this same project (documented in
`README.md`'s Credits section) already established: Poly Haven's Electronics & Appliances,
Office & Stationery, and Tools & Equipment categories contain only CC0 CRT **televisions**
(`Television_01`, `television_02`), not PC monitors, and nothing at all for motherboard/
PSU/keyboard/tower; Kenney.nl's catalogue has no computer-hardware assets whatsoever. Nothing in
this pass's web-search results contradicted that; no reason to expect it's changed.

---

## Summary

| Category | Any licence-clean candidate found? | Worth a manual follow-up? |
|---|---|---|
| Motherboard (ISA+PCI) | No | No |
| CPU + heatsink/fan (slot-1/Socket-7) | No | No |
| SDRAM DIMMs | Weak/generic only | Low priority |
| ISA sound card | One unverified lead | Low priority |
| Beige ATX PSU | No confirmed beige match | No |
| IDE hard drive | Weak/generic only | Low priority |
| CD-ROM drive | **Yes — strong lead** | **Yes** |
| 3.5" floppy drive | No (only disks/mounts found) | No |
| AGP graphics card | **Yes — strong lead** | **Yes** (check triangle count) |
| IDE ribbon cable | No | No |
| 90s webcam | CC0 but likely wrong style | Low priority |
| 15" CRT monitor | **Yes — multiple leads** | **Yes** (prefer the unbranded one) |
| Beige keyboard | One era-plausible lead | Yes, with caveats |
| Ball mouse | No clean match | No |
| Beige mid-tower case | Procedural required by CLAUDE.md regardless | N/A |

**4 of 15 categories** produced a lead worth a human opening the actual page for; the other
**11** came up empty or only turned up generic/wrong-era/wrong-licence results, reinforcing
that the project's existing procedural parts are doing real work, not just filling a gap no one
looked for. Nothing here should be integrated without first fetching the specific page, checking
the download panel's actual licence/format/triangle count, and — for anything modelled after a
real branded product (ViewSonic, Compaq, IBM, Apple, Verbatim) — resolving the real-brand
conflict with CLAUDE.md §3's rule before it goes anywhere near the scene.
