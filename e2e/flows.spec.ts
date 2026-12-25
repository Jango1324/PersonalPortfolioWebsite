import { test, expect, type Page } from '@playwright/test';

/**
 * Main-flow regression tests — CLAUDE.md §8 Phase 8 ask #2. Deliberately Chromium-only (deep 3D
 * interaction, not just "does it load") — e2e/smoke.spec.ts already covers all three engines x
 * all four required viewport sizes for the shallower "does the landing render" check. The 3D
 * terminal renders to a canvas texture, unreachable to Playwright's text/role queries directly,
 * so terminal assertions read the real DOM: the aria-live mirror (`role="log"`, CLAUDE.md §5) or
 * the hidden input's own aria-label. Parts inside the case are reached via Tab/Enter (CLAUDE.md
 * §3 "Open it up path"), not pixel coordinates, which are viewport/camera-dependent and brittle.
 *
 * Runs with `prefers-reduced-motion: reduce` emulated: `modeTransforms.ts`'s own reduced-motion
 * path (CLAUDE.md §8 "every rotation/dolly/door-swing collapses... under prefers-reduced-motion")
 * snaps every facing/power/case-open/focus tween straight to its target instead of playing the
 * real GSAP timeline — verified directly that headless Chromium renders this scene's shaders via
 * software WebGL slowly enough to stretch a ~1.2s tween to 20s+ of wall-clock time (not a hang;
 * headed Chromium and every manual check this phase ran complete the same transitions near-
 * instantly), so this sidesteps that entirely rather than fighting it with huge timeouts.
 *
 * The SAME media query also drives `detectLite.ts`'s own auto-Lite-mode switch, so reduced-motion
 * emulation lands on Lite instead of the 3D Landing — `goto3D` below clicks through Lite's "Try 3D
 * anyway" escape hatch, landing on the real 3D Scene with the fast-transition benefit intact
 * (modeTransforms.ts's check is independent of which top-level view is mounted).
 */
test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
// Headless Chromium's slow software-WebGL init (see `goto3D`'s own comment) can eat a big chunk
// of the default 30s budget just waiting for the Scene chunk to mount, before a test's own flow
// even starts — bump every test in this file rather than re-deriving this per test.
test.setTimeout(150_000);
// The file comment above says "Chromium-only" — actually enforce it (nothing else in this file
// or playwright.config.ts restricts which project runs a given spec file), otherwise this heavy,
// slow suite silently triples in CI cost across all 3 configured engines for no added coverage.
// eslint-disable-next-line no-empty-pattern -- Playwright requires the destructuring pattern here
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'deep 3D interaction flows run on Chromium only');
});

const CLICKABLE_PARTS = ['motherboard', 'ram', 'heatsinkFan', 'soundCard', 'gpu', 'psu'];
const ANIM_TIMEOUT = 20_000;

async function goto3D(page: Page) {
  await page.goto('/');
  // Both Landing and Lite are lazy-loaded (CLAUDE.md §7 perf), so an instant `isVisible()` check
  // here would race the chunk that hasn't mounted yet — wait briefly for Lite's own escape hatch
  // to actually appear before concluding we're already on the 3D Landing instead.
  const try3d = page.getByRole('button', { name: /try 3d anyway/i });
  await try3d.waitFor({ state: 'visible', timeout: 3_000 }).catch(() => null);
  if (await try3d.isVisible().catch(() => false)) {
    await try3d.click();
  }
  await expect(page.getByRole('button', { name: /power on/i })).toBeVisible();
  // The choice-panel buttons render immediately (ChoicePanels isn't behind Scene's own Suspense
  // boundary), but `LoadingScreen.tsx` — the fallback for the separately lazy-loaded Scene chunk —
  // is a full-viewport `role="status"` overlay that sits on top of them until that chunk finishes
  // downloading and mounting. A click lands fine once it's gone; while it's still up, Playwright's
  // own actionability check reports it as "intercepts pointer events" and retries until timeout.
  // Headless Chromium's software-WebGL init is the same order-of-magnitude slower than headed mode
  // that its GSAP tween playback is (see the file-level comment above) — so this can genuinely
  // take longer than a single test's default timeout, not just the usual few hundred ms.
  await page.locator('[role="status"]').waitFor({ state: 'detached', timeout: 25_000 }).catch(() => null);
}

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

async function powerOn(page: Page) {
  await page.getByRole('button', { name: /power on/i }).click();
  await expect(page.getByLabel('Terminal command input')).toBeVisible({ timeout: ANIM_TIMEOUT });
}

async function waitForLog(page: Page, pattern: RegExp, timeout = ANIM_TIMEOUT) {
  await expect(page.locator('[role="log"]')).toContainText(pattern, { timeout });
}

test.describe('power on -> terminal -> desktop -> shut down', () => {
  test('boots, opens the desktop, opens an app, and shuts back down to idle', async ({ page }) => {
    const errors = trackErrors(page);
    await goto3D(page);

    await powerOn(page);
    // Not /guest@zos/ or /ZhangirOS/ — the aria-live mirror only shows the last 6 lines
    // (TerminalInputCapture.tsx), and there's no proactive "prompt" line printed into `lines` once
    // boot finishes (submit() only appends one on an actual Enter); the shell only ever becomes
    // reachable in the DOM mirror once the user types a command. `composeNeofetch()`
    // (commands/system.ts) zips a 10-row info block against the 18-row ASCII logo (CLAUDE.md §6
    // "36x18"), so the last 6 of its ~20 output lines are always pure logo rows plus the trailing
    // blank line and the 6-theme "██" colour-swatch row — the one thing guaranteed to land in the
    // tail-6 window every time, and distinctive (nothing else in the boot sequence prints a block
    // character), so it's a reliable "boot actually finished" signal.
    await waitForLog(page, /█/);

    // The input is visually hidden by design (the real content lives on the CRT canvas texture)
    // and auto-focuses itself once terminal mode is active — not meant to be clicked directly.
    await page.keyboard.type('startx', { delay: 30 });
    await page.keyboard.press('Enter');

    const myProjectsIcon = page.getByRole('button', { name: 'My Projects' }).first();
    await expect(myProjectsIcon).toBeVisible({ timeout: ANIM_TIMEOUT });
    // Desktop icons open on double-click, same as real Win98 (DesktopIcon.tsx's `onDoubleClick`).
    await myProjectsIcon.dblclick();
    await expect(page.locator('.title-bar-text', { hasText: 'My Projects' })).toBeVisible({
      timeout: ANIM_TIMEOUT,
    });
    await page.getByRole('button', { name: 'Close' }).first().click();

    // Shut Down via the Start Menu — the specific path Phase 7 found and fixed a real bug in
    // (clicking inside the menu used to close it before the click registered).
    await page.getByRole('button', { name: /start/i }).click();
    await page.getByRole('button', { name: 'Shut Down…' }).click();
    await expect(page.getByRole('button', { name: /power on/i })).toBeEnabled({ timeout: ANIM_TIMEOUT });

    expect(errors, errors.join('\n')).toHaveLength(0);
  });

  test('rapid double-click on Power On does not break the transition', async ({ page }) => {
    const errors = trackErrors(page);
    await goto3D(page);
    // powerOn() is guarded on mode === 'idle' (CLAUDE.md §4) — a genuine double-click should be a
    // single activation plus a no-op, not two competing transitions.
    await page.getByRole('button', { name: /power on/i }).dblclick();
    await expect(page.getByLabel('Terminal command input')).toBeVisible({ timeout: ANIM_TIMEOUT });
    expect(errors, errors.join('\n')).toHaveLength(0);
  });

  test('resizing mid-transition does not throw', async ({ page }) => {
    const errors = trackErrors(page);
    await goto3D(page);
    await page.getByRole('button', { name: /power on/i }).click();
    await page.waitForTimeout(300); // mid-flight, well before the dolly settles
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(page.getByLabel('Terminal command input')).toBeVisible({ timeout: ANIM_TIMEOUT });
    expect(errors, errors.join('\n')).toHaveLength(0);
  });
});

test.describe('open it up -> parts -> panel -> close', () => {
  test('every part is reachable by keyboard and opens the real project panel', async ({ page }) => {
    const errors = trackErrors(page);
    await goto3D(page);
    await page.getByRole('button', { name: /open it up/i }).click();
    await expect(page.getByRole('button', { name: /close it up/i })).toBeVisible({ timeout: ANIM_TIMEOUT });
    await page.waitForTimeout(500); // let `interactive`/keyboard-nav's own effect settle before Tab

    for (const part of CLICKABLE_PARTS) {
      // `hoveredPart` resets to null every time a part is focused and then closed (CLAUDE.md §4
      // focusPart/back), so Tab always restarts from index 0 — press it (index+1) times.
      for (let i = 0; i <= CLICKABLE_PARTS.indexOf(part); i++) {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(80);
      }
      await page.keyboard.press('Enter');
      // Not toBeVisible()/toBeHidden() on the close button: the panel animates open/closed via a
      // CSS transform (ProjectPanel.module.css's `.panel`/`.panel.open`, translateX(100%) rather
      // than display:none), and its content keeps rendering through the slide-shut transition by
      // design (ProjectPanel.tsx's own "keep showing the last focused part's content while
      // closing" comment) — so the close button's DOM node stays "visible" by Playwright's
      // criteria (non-empty box, not display:none/visibility:hidden) on every cycle after the
      // first, regardless of open/closed state. `aria-hidden` on the <aside> is the one attribute
      // ProjectPanel actually flips off `mode === 'focus'`, so it's the real signal here.
      await expect(page.locator('aside')).toHaveAttribute('aria-hidden', 'false', { timeout: ANIM_TIMEOUT });
      await page.keyboard.press('Escape');
      await expect(page.locator('aside')).toHaveAttribute('aria-hidden', 'true', { timeout: ANIM_TIMEOUT });
    }

    await page.getByRole('button', { name: /close it up/i }).click();
    await expect(page.getByRole('button', { name: /open it up/i })).toBeEnabled({ timeout: ANIM_TIMEOUT });

    expect(errors, errors.join('\n')).toHaveLength(0);
  });
});

test.describe('navigation', () => {
  test('deep link to /resume renders real content directly', async ({ page }) => {
    await page.goto('/resume');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Zhangir/i);
  });

  test('browser back/forward between / and /resume works', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /plain résumé/i }).click();
    await expect(page).toHaveURL(/\/resume$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('button', { name: /power on/i })).toBeVisible();
    await page.goForward();
    await expect(page).toHaveURL(/\/resume$/);
  });
});
