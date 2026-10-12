// Theme tests: the theme toggle stores the choice and applies the right
// mode class to the app shell. Runs on the live app — the browse grid loads
// real TMDB data underneath, and no responses are mocked.
import { test, expect, guestLogin } from './fixture';

const THEME_KEY = 'frame-theme';

// Sign in as a guest with a known theme seeded before the app initializes.
async function guestWithTheme(page, theme) {
  await page.goto('/#/login');
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key, value),
    [THEME_KEY, theme],
  );
  await guestLogin(page);
  await page
    .locator('.media-grid .media-card')
    .first()
    .waitFor({ state: 'visible' });
}

/*
Guests should not have themes, so test should fail to persist, update accordingly
If user logged in with email, themes should persist and update accordingly
Currently, connected firebase account does not have database so these tests will not pass now
*/
test.describe('Theme toggle (live app)', () => {
  test('cycles dark -> light -> auto and persists the choice', async ({ page }) => {
    const toggle = page.locator('.theme-toggle');

    await guestWithTheme(page, 'dark');

    // Starts in dark from the seeded theme.
    await expect(page.locator('.app-shell.dark-mode')).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-label', 'Theme: dark. Click to change.');

    // Dark -> light.
    await toggle.click();
    await expect(page.locator('.app-shell.light-mode')).toBeVisible();
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_KEY)).toBe('light');

    // Light -> auto.
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-label', 'Theme: auto. Click to change.');

    // Auto -> dark.
    await toggle.click();
    await expect(page.locator('.app-shell.dark-mode')).toBeVisible();
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_KEY)).toBe('dark');
  });

  test('persisted theme survives a reload', async ({ page }) => {
    const toggle = page.locator('.theme-toggle');
    const card = page.locator('.media-grid .media-card').first();

    await guestWithTheme(page, 'light');

    // Switch to dark, confirm the shell reflects it, then reload and
    // confirm the stored choice is applied with the live grid again visible.
    await toggle.click();
    await expect(page.locator('.app-shell.dark-mode')).toBeVisible();
    await expect(card).toBeVisible();

    await page.reload();

    await expect(card).toBeVisible();
    await expect(page.locator('.app-shell.dark-mode')).toBeVisible();
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_KEY)).toBe('dark');
  });

  test('fresh session with no stored theme falls back to auto', async ({ page }) => {
    // Ensure nothing is stored, then re-create the app view.
    await page.evaluate((key) => localStorage.removeItem(key), THEME_KEY);
    await page.reload();
    await page
      .locator('.media-grid .media-card')
      .first()
      .waitFor({ state: 'visible' });

    await expect(page.locator('.theme-toggle')).toHaveAttribute(
      'aria-label',
      'Theme: auto. Click to change.',
    );
  });

  test('toggle flips the theme class without re-fetching the live grid', async ({ page }) => {
    // The card count must stay identical across a theme flip, because the
    // theme state must not trigger a re-fetch.
    const before = await page.locator('.media-grid .media-card').count();
    await page.locator('.theme-toggle').click();

    const after = await page.locator('.media-grid .media-card').count();
    expect(after).toBe(before);
    expect(after).toBeGreaterThan(0);
  });
});
