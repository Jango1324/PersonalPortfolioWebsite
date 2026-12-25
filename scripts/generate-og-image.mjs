import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

/**
 * Builds public/og.png (1200x630) — CLAUDE.md Phase 8 item 4: "a render of the floating PC
 * between the dot words MEIRBEK ZHANGIR / PERSONAL WEBSITE". Reuses the same 5x7 dot-matrix
 * glyph bitmaps as the real site's DotMatrixWordmark (src/app/dotMatrixFont.ts, kept as a plain
 * object literal here since this script runs outside the Vite/TS toolchain) and the same hero PC
 * still already rendered for Lite mode (public/lite/pc-idle.webp), composited as flat SVG + PNG
 * rather than spinning up a second headless-browser render pass for one static image.
 */
const FONT_5X7 = {
  M: ['10001', '11011', '10101', '10001', '10001', '10001', '10001'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  A: ['00100', '01010', '10001', '11111', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10101', '10011', '10001', '10001'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  W: ['10001', '10001', '10001', '10001', '10101', '11011', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
};

const WIDTH = 1200;
const HEIGHT = 630;
// Pure black, matching pc-idle.webp's own void background exactly (CLAUDE.md §3 "pure #000
// background") — anything lighter (e.g. the page's --bg token, #0B0F0C) leaves a visible seam
// where the composited image's rectangle meets the canvas.
const BG = '#000000';
const DOT_COLOR = '#EDE6D6';
const CELL = 12.5;
const DOT_R = 4.3;
const LETTER_GAP = 15;
const WORD_GAP = 34;
const GLYPH_H = CELL * 7;

function wordWidth(word) {
  return word.length * 5 * CELL + (word.length - 1) * LETTER_GAP;
}

function wordSvg(word, x, y) {
  let cx = x;
  let out = '';
  for (const ch of word) {
    const bitmap = FONT_5X7[ch];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (bitmap[row][col] === '1') {
          const dx = cx + col * CELL + CELL / 2;
          const dy = y + row * CELL + CELL / 2;
          out += `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="${DOT_R}" fill="${DOT_COLOR}" />\n`;
        }
      }
    }
    cx += 5 * CELL + LETTER_GAP;
  }
  return out;
}

function wordmarkLineSvg(words, y) {
  const widths = words.map(wordWidth);
  const totalWidth = widths.reduce((a, b) => a + b, 0) + WORD_GAP * (words.length - 1);
  let x = (WIDTH - totalWidth) / 2;
  let out = '';
  words.forEach((word, i) => {
    out += wordSvg(word, x, y);
    x += widths[i] + WORD_GAP;
  });
  return out;
}

async function main() {
  const topY = 60;
  const bottomY = HEIGHT - 60 - GLYPH_H;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
      <rect width="${WIDTH}" height="${HEIGHT}" fill="${BG}" />
      ${wordmarkLineSvg(['MEIRBEK', 'ZHANGIR'], topY)}
      ${wordmarkLineSvg(['PERSONAL', 'WEBSITE'], bottomY)}
    </svg>
  `;

  const pcPath = path.join(root, 'public', 'lite', 'pc-idle.webp');
  const pcMeta = await sharp(pcPath).metadata();
  const bandTop = topY + GLYPH_H + 20;
  const bandBottom = bottomY - 20;
  const bandHeight = bandBottom - bandTop;
  const scale = bandHeight / pcMeta.height;
  const pcWidth = Math.round(pcMeta.width * scale);
  const pcHeight = Math.round(pcMeta.height * scale);
  const pcResized = await sharp(pcPath).resize(pcWidth, pcHeight).toBuffer();

  const outPath = path.join(root, 'public', 'og.png');
  await sharp(Buffer.from(svg))
    .composite([
      {
        input: pcResized,
        left: Math.round((WIDTH - pcWidth) / 2),
        top: Math.round(bandTop + (bandHeight - pcHeight) / 2),
      },
    ])
    .png()
    .toFile(outPath);

  console.log('wrote', path.relative(root, outPath));
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
