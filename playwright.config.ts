import { defineConfig, devices } from '@playwright/test';

/**
 * Cross-browser/viewport smoke suite — CLAUDE.md Phase 7 ask #5: "test at 390×844, 768×1024,
 * 1440×900 and 2560×1440 in Chromium, Firefox and WebKit." A smoke pass (loads, no console
 * errors, the core landing/terminal/hardware entry points render), not a full E2E suite — the
 * detailed interaction coverage already lives in the manual QA passes done per phase.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  // The default (one worker per CPU core) over-subscribes a single dev-server-backed suite this
  // small — 3 browser engines all hammering one `vite preview` at once flakes on timing-sensitive
  // assertions under real contention, not because of an app bug (verified: every failure here
  // reproduced only at the default worker count and passed cleanly at workers: 3).
  workers: 3,
  reporter: [['list']],
  webServer: {
    command: 'npm run preview -- --port 4174',
    url: 'http://localhost:4174',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  use: {
    baseURL: 'http://localhost:4174',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
