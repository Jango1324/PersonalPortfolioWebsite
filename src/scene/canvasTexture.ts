import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace } from 'three';

export interface DynamicCanvasTexture {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: CanvasTexture;
  /** Call after redrawing `ctx` to push the change to the GPU. */
  update: () => void;
}

/**
 * A small HTML canvas driven as a Three.js texture — used for instrument
 * screens (oscilloscope waveform, PSU 7-segment readouts, multimeter LCD,
 * tiny TFTs) instead of a GLSL shader, since it's far cheaper to author and
 * plenty fast for a handful of low-res, infrequently-redrawn displays.
 */
export function createDynamicCanvasTexture(width: number, height: number): DynamicCanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return {
    canvas,
    ctx,
    texture,
    update: () => {
      texture.needsUpdate = true;
    },
  };
}

/**
 * A canvas texture that redraws itself at a capped rate via `useFrame` —
 * the scope waveform, PSU digits, and other small instrument screens all
 * use this instead of a per-frame shader, since a 128x96 canvas redrawn a
 * few times a second is effectively free next to the rest of the scene.
 * `animate: false` (prefers-reduced-motion) draws exactly once and stops.
 */
export function useAnimatedCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, elapsed: number) => void,
  options: { fps?: number; animate?: boolean } = {},
) {
  const { fps = 8, animate = true } = options;
  const state = useMemo(() => createDynamicCanvasTexture(width, height), [width, height]);
  const lastDraw = useRef(0);

  useEffect(() => {
    draw(state.ctx, 0);
    state.update();
    return () => state.texture.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- draw is re-created each render by design; only run on mount/unmount
  }, [state]);

  useFrame(({ clock }) => {
    if (!animate) return;
    const t = clock.getElapsedTime();
    if (t - lastDraw.current < 1 / fps) return;
    lastDraw.current = t;
    draw(state.ctx, t);
    state.update();
  });

  return state.texture;
}
