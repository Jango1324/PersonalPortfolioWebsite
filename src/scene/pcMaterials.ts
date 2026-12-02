import { useMemo } from 'react';
import { RepeatWrapping, Texture } from 'three';

/** Deterministic pseudo-noise (no Math.random) so texture generation stays pure for React's render rules. */
function hashNoise(i: number): number {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * A tiny tiled grayscale noise texture used as a roughnessMap — breaks up the
 * flat "white clay" look a uniform meshStandardMaterial gives beige plastic,
 * standing in for scuffs/wear without needing a real scanned texture.
 * CLAUDE.md §3 revision ("kill the white clay look").
 */
export function useRoughnessNoiseTexture(repeat = 6): Texture {
  return useMemo(() => {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const imageData = ctx.createImageData(size, size);
      for (let i = 0; i < imageData.data.length; i += 4) {
        const v = 170 + Math.floor(hashNoise(i) * 60);
        imageData.data[i] = v;
        imageData.data[i + 1] = v;
        imageData.data[i + 2] = v;
        imageData.data[i + 3] = 255;
      }
      ctx.putImageData(imageData, 0, 0);
    }
    const texture = new Texture(canvas);
    texture.needsUpdate = true;
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(repeat, repeat);
    return texture;
  }, [repeat]);
}
