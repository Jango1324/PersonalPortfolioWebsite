import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';

/**
 * Captures fully-rendered, CSS-inlined HTML snapshots of /, /resume, and a 404 route against a
 * running `npm run preview` server on port 4173, for feeding to a static HTML analyzer (e.g. the
 * `ai-design-tells` linter: `uvx --from ai-design-tells ai-design-tells .audit-snapshots/*.html`).
 * This is a CSR-only SPA, so a plain `page.content()` dump references its CSS via external
 * `<link>` tags a static analyzer can't follow — inlining each stylesheet's actual text into a
 * `<style>` block is what lets the analyzer see the real computed styles (font sizes, tracking,
 * transitions, border-radius, …) instead of silently seeing none of them.
 */

const BASE_URL = process.env.AUDIT_URL ?? 'http://localhost:4173';
const OUT_DIR = '.audit-snapshots';

const browser = await chromium.launch();

async function captureInlined(page, outPath) {
  const html = await page.content();
  const cssUrls = [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
  let inlineStyle = '';
  for (const url of cssUrls) {
    const absUrl = url.startsWith('http') ? url : `${BASE_URL}${url}`;
    const res = await fetch(absUrl);
    if (res.ok) inlineStyle += `\n/* ${url} */\n` + (await res.text());
  }
  const withInlined = html.replace('</head>', `<style>${inlineStyle}</style></head>`);
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.writeFile(outPath, withInlined);
  console.log('wrote', outPath, withInlined.length, 'bytes,', cssUrls.length, 'stylesheets inlined');
}

{
  // Real 3D landing, settled idle (not reduced-motion, which would capture Lite mode instead).
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${BASE_URL}/`);
  await page.waitForTimeout(500);
  await page.keyboard.press('Space').catch(() => null); // skip the intro if it's still playing
  await page.getByRole('button', { name: /power on/i }).waitFor({ timeout: 15000 });
  await page.waitForTimeout(8000); // let the entrance settle and the overlay fade in
  await captureInlined(page, `${OUT_DIR}/landing.html`);
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${BASE_URL}/resume`);
  await page.waitForTimeout(500);
  await captureInlined(page, `${OUT_DIR}/resume.html`);
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${BASE_URL}/this-page-does-not-exist`);
  await page.waitForTimeout(500);
  await captureInlined(page, `${OUT_DIR}/404.html`);
  await page.close();
}

await browser.close();
