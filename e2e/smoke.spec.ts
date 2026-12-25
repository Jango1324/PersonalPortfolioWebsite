import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { name: '390x844', width: 390, height: 844 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '2560x1440', width: 2560, height: 1440 },
];

for (const viewport of VIEWPORTS) {
  test.describe(`landing @ ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test('loads with no console errors and the two choice CTAs reachable', async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => consoleErrors.push(String(err)));

      await page.goto('/');
      await expect(page).toHaveTitle(/Zhangir Meirbek/);

      // Either the 3D landing's edge-fade panels or (no-WebGL/webkit-flaky-gl environments)
      // Lite mode's big buttons — both expose the same two accessible names.
      await expect(page.getByRole('button', { name: /power on/i })).toBeVisible({ timeout: 15_000 });
      await expect(page.getByRole('button', { name: /open it up/i })).toBeVisible();
      await expect(page.getByRole('link', { name: /plain résumé/i })).toBeVisible();

      expect(consoleErrors, `console errors: ${consoleErrors.join('\n')}`).toHaveLength(0);
    });
  });
}

test('resume page loads with no console errors', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(String(err)));

  await page.goto('/resume');
  await expect(page).toHaveTitle(/Zhangir Meirbek/);
  expect(consoleErrors, `console errors: ${consoleErrors.join('\n')}`).toHaveLength(0);
});
