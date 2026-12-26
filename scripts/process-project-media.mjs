import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { mkdir, copyFile, writeFile, rm, unlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const RAW = path.join(root, 'public', 'projects'); // where the user drops originals, flat
const MAX_BYTES = 300 * 1024;

/**
 * One-time asset pipeline for the real project media Zhangir dropped in `public/projects/`
 * (flat, original filenames) — moves originals out to `assets-src/projects/<slug>/` (not shipped),
 * writes compressed webp stills into `public/projects/<slug>/`, downloads+saves a local webp
 * thumbnail for each YouTube video (never hotlinked), and rasterizes page 1 of the UniToMBench
 * PDF as a preview image. Re-run manually if new originals are dropped — not part of `npm run
 * build`, same as `ascii-logo.mjs`/`render-parts.mjs`.
 */

async function toWebp(srcPath, destPath, { width, height, position } = {}) {
  await mkdir(path.dirname(destPath), { recursive: true });
  let quality = 82;
  let buf;
  for (; quality >= 40; quality -= 8) {
    let pipeline = sharp(srcPath);
    if (height) {
      // Crop to an exact aspect ratio (e.g. the media carousel's own 16:10 stage) rather than
      // leaving it to the carousel's own `object-fit: cover`, which always centers — fine for a
      // photo, but for a portrait PDF page that crops out the title in favor of mid-page body
      // text. `position` anchors the crop instead (e.g. 'top' keeps the title/authors visible).
      pipeline = pipeline.resize({
        width,
        height,
        fit: 'cover',
        position,
        withoutEnlargement: true,
      });
    } else if (width) {
      pipeline = pipeline.resize({ width, withoutEnlargement: true });
    }
    buf = await pipeline.webp({ quality }).toBuffer();
    if (buf.length <= MAX_BYTES) break;
  }
  await writeFile(destPath, buf);
  console.log(
    `  wrote ${path.relative(root, destPath)} (${(buf.length / 1024).toFixed(0)} KB, q${quality})`,
  );
}

async function fetchYoutubeThumb(videoId) {
  for (const variant of ['maxresdefault', 'hqdefault']) {
    const res = await fetch(`https://img.youtube.com/vi/${videoId}/${variant}.jpg`);
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      // youtube returns a 120x90 grey placeholder (http 200) for sizes that don't exist —
      // maxresdefault in particular 404s cleanly, but guard on size just in case.
      if (buf.length > 2000) return buf;
    }
  }
  throw new Error(`no thumbnail found for video ${videoId}`);
}

async function main() {
  console.log('--- Bell 407 CAD ---');
  const bellSrcDir = path.join(RAW);
  await copyFile(
    path.join(bellSrcDir, 'Bell407.png'),
    path.join(root, 'assets-src', 'projects', 'bell-407-cad', 'Bell407.png'),
  );
  await copyFile(
    path.join(bellSrcDir, 'Bell407 2.png'),
    path.join(root, 'assets-src', 'projects', 'bell-407-cad', 'Bell407-2.png'),
  );
  await toWebp(
    path.join(bellSrcDir, 'Bell407.png'),
    path.join(RAW, 'bell-407-cad', 'render-01.webp'),
    { width: 1600 },
  );
  await toWebp(
    path.join(bellSrcDir, 'Bell407 2.png'),
    path.join(RAW, 'bell-407-cad', 'render-02.webp'),
    { width: 1600 },
  );
  {
    const buf = await fetchYoutubeThumb('9KuMBIv1l1E');
    const tmp = path.join(root, 'scratch-bell-thumb.jpg');
    await writeFile(tmp, buf);
    await toWebp(tmp, path.join(RAW, 'bell-407-cad', 'demo-thumb.webp'), { width: 1280 });
    await unlink(tmp);
  }

  console.log('--- JPod ---');
  await copyFile(
    path.join(RAW, 'Jpod.png'),
    path.join(root, 'assets-src', 'projects', 'jpod', 'Jpod.png'),
  );
  await toWebp(path.join(RAW, 'Jpod.png'), path.join(RAW, 'jpod', 'device-01.webp'), {
    width: 1600,
  });

  console.log('--- Pedestrian detection ---');
  await copyFile(
    path.join(RAW, 'Pedestrian detection.png'),
    path.join(root, 'assets-src', 'projects', 'pedestrian-detection', 'Pedestrian-detection.png'),
  );
  await toWebp(
    path.join(RAW, 'Pedestrian detection.png'),
    path.join(RAW, 'pedestrian-detection', 'setup-01.webp'),
    { width: 1600 },
  );
  {
    const buf = await fetchYoutubeThumb('s8YpbszbvGQ');
    const tmp = path.join(root, 'scratch-pedestrian-thumb.jpg');
    await writeFile(tmp, buf);
    await toWebp(tmp, path.join(RAW, 'pedestrian-detection', 'demo-thumb.webp'), { width: 1280 });
    await unlink(tmp);
  }

  console.log('--- UniToMBench ---');
  await copyFile(
    path.join(RAW, 'Researchpaper.pdf'),
    path.join(root, 'assets-src', 'projects', 'unitombench', 'Researchpaper.pdf'),
  );
  await copyFile(path.join(RAW, 'Researchpaper.pdf'), path.join(RAW, 'unitombench', 'paper.pdf'));
  {
    const prefix = path.join(root, 'scratch-unitombench-page');
    execFileSync(
      'pdftoppm',
      ['-png', '-f', '1', '-l', '1', '-r', '150', path.join(RAW, 'Researchpaper.pdf'), prefix],
      {
        stdio: 'inherit',
      },
    );
    // pdftoppm zero-pads the page number (width depends on total page count, but it's always
    // at least 2 digits even for a single-page extraction) — `-1.png` never actually appears.
    const pagePng = `${prefix}-01.png`;
    if (!existsSync(pagePng)) throw new Error(`pdftoppm did not produce ${pagePng}`);
    await toWebp(pagePng, path.join(RAW, 'unitombench', 'paper-preview.webp'), {
      width: 1200,
      height: 750,
      position: 'top',
    });
    await unlink(pagePng);
  }

  console.log('--- cleaning up original flat files from public/projects/ ---');
  for (const f of [
    'Bell407.png',
    'Bell407 2.png',
    'Jpod.png',
    'Pedestrian detection.png',
    'Researchpaper.pdf',
    'bell407video.txt',
    'jpodlink.txt',
    'pedestriandetection.txt',
    'Researchpaperlink.txt',
  ]) {
    const p = path.join(RAW, f);
    if (existsSync(p)) await rm(p);
  }

  console.log('done');
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
