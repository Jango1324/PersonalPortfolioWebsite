import { useMemo } from 'react';
import { CanvasTexture } from 'three';

const SIZE = 512;
const STEP = 32;

function drawGrid(ctx: CanvasRenderingContext2D) {
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  const maxR = SIZE / 2;

  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.strokeStyle = 'rgba(178, 206, 255, 1)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= SIZE; x += STEP) {
    ctx.globalAlpha = Math.max(0, 1 - Math.abs(x - cx) / maxR) * 0.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, SIZE);
    ctx.stroke();
  }
  for (let y = 0; y <= SIZE; y += STEP) {
    ctx.globalAlpha = Math.max(0, 1 - Math.abs(y - cy) / maxR) * 0.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SIZE, y);
    ctx.stroke();
  }

  // Radial alpha fade baked straight into the texture, so it melts out before the plane's own
  // edge rather than cutting off sharply — CLAUDE.md §3 "Open it up path": "a faint blueprint
  // grid (thin lines, low opacity, radial fade)".
  const fade = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(0.7, 'rgba(0,0,0,0.3)');
  fade.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.globalCompositeOperation = 'source-over';
}

let cachedGridTexture: CanvasTexture | null = null;

function getGridTexture(): CanvasTexture {
  if (cachedGridTexture) return cachedGridTexture;
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d')!;
  drawGrid(ctx);
  cachedGridTexture = new CanvasTexture(canvas);
  return cachedGridTexture;
}

interface BlueprintGridProps {
  /** 0 → invisible, fades up as the exploded assembly's lighting transition plays. */
  opacity: number;
}

/**
 * A faint, radially-faded blueprint grid beneath the exploded teardown
 * assembly — part of the "inspection-table" lighting transition, CLAUDE.md
 * §3 "Open it up path" (Phase 2f). Purely atmospheric: no collision/layout
 * purpose, just a floor cue under the compact internals cluster.
 */
export default function BlueprintGrid({ opacity }: BlueprintGridProps) {
  const texture = useMemo(() => getGridTexture(), []);
  if (opacity <= 0.01) return null;
  return (
    <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.8, 0.8]} />
      <meshBasicMaterial map={texture} transparent opacity={opacity * 0.5} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
