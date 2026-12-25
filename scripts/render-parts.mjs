// CLAUDE.md §8 Phase 8 — renders each of the 6 interior parts in isolation (same procedural
// components the real scene uses, via `src/dev/PartRenderStage.tsx`'s `?renderPart=<id>` route)
// on a transparent background, for `src/fallback/Lite.tsx`'s "Open it up" grid. Needs a running
// `npm run preview` (or `npm run dev`) server — point RENDER_PARTS_URL at it if not the default.
// Run with `npm run render-parts`. @playwright/test + sharp are devDependencies only.
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const PARTS = ['motherboard', 'ram', 'heatsinkFan', 'soundCard', 'gpu', 'psu'];
const BASE_URL = process.env.RENDER_PARTS_URL ?? 'http://localhost:4173';
const SIZE = 640;
const OUT_DIR = path.join(root, 'public', 'lite', 'parts');

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });

  for (const part of PARTS) {
    await page.goto(`${BASE_URL}/?renderPart=${part}`);
    await page.waitForTimeout(700); // let instanced meshes / baked canvas textures finish a frame
    const png = await page.screenshot({ omitBackground: true });
    const outPath = path.join(OUT_DIR, `${part}.webp`);
    await sharp(png).webp({ quality: 90, alphaQuality: 100 }).toFile(outPath);
    console.log('wrote', path.relative(root, outPath));
  }

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
