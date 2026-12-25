/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // lightningcss (Vite's default CSS minifier) rejects 98.css's `@media (not(hover))` as invalid
  // syntax and this Vite version doesn't bundle esbuild as a fallback minifier, so CSS
  // minification is off entirely rather than failing the build. CLAUDE.md §5 Phase 4 (ZhangirOS
  // 98 desktop, `src/desktop/`) — a small CSS size trade-off for a build that actually succeeds.
  build: {
    cssMinify: false,
  },
  test: {
    environment: 'jsdom',
  },
});
