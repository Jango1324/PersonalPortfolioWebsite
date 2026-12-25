import { useAnimatedCanvasTexture } from '../scene/canvasTexture';
import { useAppStore } from '../state/store';
import { useTerminalStore } from './terminalStore';
import { getTheme } from './themes';
import type { Line } from './line';

const WIDTH = 2048;
const HEIGHT = 1536;
/** Canvas redraw rate — plenty for a blinking cursor and warm-up animation without burning frame time. */
const DRAW_FPS = 12;
const FONT = `40px 'VT323', monospace`;
const CHAR_WIDTH = 22.5;
const LINE_HEIGHT = 44;
const MAX_VISIBLE_LINES = Math.floor((HEIGHT - 120) / LINE_HEIGHT);

function drawWarmup(ctx: CanvasRenderingContext2D, w: number, h: number, warmupT: number) {
  const cx = w / 2;
  const cy = h / 2;
  if (warmupT < 0.08) return; // degauss thunk — screen stays dark
  ctx.fillStyle = '#d6f5e0';
  if (warmupT < 0.45) {
    // Bright dot expanding
    const r = ((warmupT - 0.08) / 0.37) * 24 + 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (warmupT < 0.75) {
    // Dot stretches into a horizontal line
    const lineW = ((warmupT - 0.45) / 0.3) * w;
    ctx.fillRect(cx - lineW / 2, cy - 4, Math.max(lineW, 8), 8);
    return;
  }
  // Line expands into the full raster
  const rasterT = Math.min(1, (warmupT - 0.75) / 0.25);
  ctx.globalAlpha = rasterT;
  ctx.fillStyle = '#0c1f16';
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;
}

/** Draws one `Line` (an array of coloured spans) left-to-right at a fixed monospace cell width,
 * so columns line up — the neofetch logo/info zip and the matrix/snake grids both depend on
 * every character occupying the same width regardless of colour run boundaries. */
function drawLine(ctx: CanvasRenderingContext2D, line: Line, x: number, y: number, defaultColor: string) {
  let cx = x;
  for (const span of line) {
    ctx.fillStyle = span.color ?? defaultColor;
    for (const ch of span.text) {
      ctx.fillText(ch, cx, y);
      cx += CHAR_WIDTH;
    }
  }
}

function drawTerminal(ctx: CanvasRenderingContext2D, w: number, h: number, elapsed: number) {
  const { lines, input, cwd, themeName, liveMode, liveFrame } = useTerminalStore.getState();
  const theme = getTheme(themeName);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.font = FONT;
  ctx.textBaseline = 'top';

  const cursorOn = Math.floor(elapsed * 2) % 2 === 0;
  const promptPath = cwd === '/' ? '~' : cwd;
  const promptLine: Line = [{ text: `guest@zos:${promptPath}$ `, color: theme.accent }, { text: `${input}${cursorOn ? '_' : ' '}` }];

  const visible: Line[] =
    liveMode !== 'none' ? liveFrame : [...lines, promptLine].slice(-MAX_VISIBLE_LINES);

  let y = 40;
  for (const line of visible) {
    drawLine(ctx, line, 48, y, theme.text);
    y += LINE_HEIGHT;
  }
}

/**
 * The terminal's canvas texture — CLAUDE.md §3 "Power on path": rendered at
 * 2048×1536 and mapped onto the curved CRT screen mesh through the CRT
 * shader (`crtShader.ts`). `warmupT` is the 0..1 slice of the shared
 * `power` progress covering degauss -> dot -> line -> raster; once past
 * that the canvas draws the live terminal content instead. Built on the
 * same `useAnimatedCanvasTexture` helper the rest of the PC's baked-in
 * textures use (CLAUDE.md §9 `canvasTexture.ts`), so the actual canvas
 * mutation happens inside the `draw` callback it owns rather than directly
 * inside this hook — see that file's own comment for why that split matters
 * (react-hooks/immutability flags canvas writes made directly inside a
 * `useFrame` body closing over a `useMemo` value).
 */
export function useCrtTerminalTexture(warmupT: number) {
  const mode = useAppStore((s) => s.mode);
  const active = mode === 'poweringOn' || mode === 'booting' || mode === 'terminal';

  const draw = (ctx: CanvasRenderingContext2D, elapsed: number) => {
    ctx.fillStyle = '#05100a';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    if (warmupT < 1) {
      drawWarmup(ctx, WIDTH, HEIGHT, warmupT);
    } else {
      drawTerminal(ctx, WIDTH, HEIGHT, elapsed);
    }
  };

  return useAnimatedCanvasTexture(WIDTH, HEIGHT, draw, { fps: DRAW_FPS, animate: active });
}
