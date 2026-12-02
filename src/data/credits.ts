export interface Credit {
  title: string;
  author: string;
  sourceUrl: string;
  licence: 'CC0' | 'CC-BY 3.0' | 'CC-BY 4.0';
  changes: string;
}

/**
 * Every external asset used anywhere in the 3D scene — CLAUDE.md §3/§8. Only
 * CC0 / CC-BY 3.0 / CC-BY 4.0 assets are allowed. Surfaced in the README
 * "Credits" section, a "Credits" link on /resume, and (Phase 4) the
 * `credits` terminal command.
 *
 * Everything in the scene is otherwise built procedurally — the retro PC
 * tower, CRT, keyboard, mouse, oscilloscope, bench PSU, and every room prop
 * are hand-authored three.js primitives, not downloaded models. See the
 * README "Credits" section for the CC0/CC-BY search that preceded that
 * decision (nothing suitable was found for most categories).
 */
export const credits: Credit[] = [
  {
    title: 'Dikhololo Night (HDRI)',
    author: 'Poly Haven',
    sourceUrl: 'https://polyhaven.com/a/dikhololo_night',
    licence: 'CC0',
    changes: 'Used unmodified, at low intensity, as the scene’s ambient reflection environment (drei <Environment preset="night">).',
  },
];
