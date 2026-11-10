// Theme tests for the live app.
//
// How the app actually behaves (see src/auth/AuthContext.jsx and
// src/pages/BrowsePage.jsx):
//   - A signed-in account (email/Google) loads `themePreference` from
//     Firestore at users/{uid} and writes it back whenever the toggle changes.
//   - Guests (anonymous auth) always start in "auto", which follows the
//     operating system, and never persist a choice. A reload resets them.
//   - The toggle cycles dark -> light -> auto -> dark.
//
// The browse grid underneath loads real TMDB data; nothing is mocked.
import { test, expect, guestLogin, signIn } from './fixture';

const TOGGLE = '.theme-toggle';
const FIRST_CARD = '.media-grid .media-card';
const THEMES = ['dark', 'light', 'auto'];

// Every test signs in with the shared TEST_EMAIL account from .env and the
// theme preference lives on that single Firebase user, so run these in order
// instead of in parallel workers that would overwrite each other.
test.describe.configure({ mode: 'serial' });

const labelFor = (theme) => `Theme: ${theme}. Click to change.`;

async function waitForBrowse(page) {
  await page.locator(FIRST_CARD).first().waitFor({ state: 'visible' });
  await page.locator(TOGGLE).waitFor({ state: 'visible' });
}

async function currentTheme(page) {
  const label = await page.locator(TOGGLE).getAttribute('aria-label');

  return label?.match(/^Theme: (dark|light|auto)\./)?.[1] ?? null;
}

// The shell class the current theme should produce (auto follows the OS).
async function expectedShellClass(page, theme) {
  if (theme !== 'auto') return `${theme}-mode`;

  const prefersDark = await page.evaluate(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  return prefersDark ? 'dark-mode' : 'light-mode';
}

async function expectTheme(page, theme) {
  await page.waitForTimeout(250);
  await expect(page.locator(TOGGLE)).toHaveAttribute('aria-label', labelFor(theme));
  await expect(
    page.locator(`.app-shell.${await expectedShellClass(page, theme)}`),
  ).toBeVisible();
}

// Click the toggle until the requested theme is active. The cycle is three
// steps, so at most three clicks are needed from any starting point.
async function setTheme(page, theme) {
  const toggle = page.locator(TOGGLE);

  await expect(toggle).toHaveAttribute(
    'aria-label',
    /^Theme: (dark|light|auto)\. Click to change\.$/,
  );

  for (let attempt = 0; attempt < THEMES.length; attempt += 1) {
    const before = await currentTheme(page);

    if (before === theme) return;

    await toggle.click();

    if (before) {
      await expect(toggle).not.toHaveAttribute('aria-label', labelFor(before));
    }
  }

  await expect(toggle).toHaveAttribute('aria-label', labelFor(theme));
}

async function settledOnTheme(page, theme, timeout = 5_000) {
  try {
    await expect(page.locator(TOGGLE)).toHaveAttribute(
      'aria-label',
      labelFor(theme),
      { timeout },
    );

    return true;
  } catch {
    return false;
  }
}

// Firebase writes are asynchronous, so a reload can race an in-flight save.
// Reload within a bounded window until the saved preference is applied.
async function expectSavedThemeSurvivesReload(page, theme) {
  await expect
    .poll(
      async () => {
        await page.reload();
        await waitForBrowse(page);

        return settledOnTheme(page, theme);
      },
      { timeout: 25_000, intervals: [1_000] },
    )
    .toBe(true);
}

async function logout(page) {
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/#\/login/);
}

test.describe('Theme preference', () => {
  test('an account keeps its saved theme across a reload', async ({ page }) => {
    await setTheme(page, 'light');
    await expectTheme(page, 'light');

    // Still light after a full reload, which means it came back from Firebase
    // rather than from in-memory state.
    await expectSavedThemeSurvivesReload(page, 'light');
    await expectTheme(page, 'light');
  });

  test('an account restores its saved preference after logging back in', async ({ page }) => {
    await setTheme(page, 'dark');
    // Make sure the write reached Firebase before the session ends.
    await expectSavedThemeSurvivesReload(page, 'dark');

    await logout(page);

    // Email + password sign-in: the saved preference must win over the
    // auto default that guests get.
    await signIn(page);
    await waitForBrowse(page);

    await expectTheme(page, 'dark');
  });

  test('the toggle flips the theme class without re-fetching the live grid', async ({ page }) => {
    // The card count must stay identical across a theme flip, because theme
    // state must not trigger a re-fetch.
    const before = await page.locator(FIRST_CARD).count();
    const startingTheme = await currentTheme(page);

    await page.locator(TOGGLE).click();
    await expect(page.locator(TOGGLE)).not.toHaveAttribute(
      'aria-label',
      labelFor(startingTheme),
    );

    const after = await page.locator(FIRST_CARD).count();

    expect(after).toBe(before);
    expect(after).toBeGreaterThan(0);
  });
});

test.describe('Guest theme', () => {
  // A dark OS makes "system mode" observable instead of coinciding with the
  // default light rendering.
  test.use({ colorScheme: 'dark' });

  test('a guest always starts in the system theme', async ({ page }) => {
    await logout(page);
    await guestLogin(page);
    await waitForBrowse(page);

    // No saved preference applies to a guest: auto + the dark OS palette.
    await expectTheme(page, 'auto');
    await expect(page.locator('.app-shell.dark-mode')).toBeVisible();
  });

  test('a guest theme change is not persisted', async ({ page }) => {
    await logout(page);
    await guestLogin(page);
    await waitForBrowse(page);

    // Override the dark system theme for this session only.
    await setTheme(page, 'light');
    await expectTheme(page, 'light');

    // Guests get no persistence, so a reload returns to auto/system.
    await page.reload();
    await waitForBrowse(page);

    await expectTheme(page, 'auto');
    await expect(page.locator('.app-shell.dark-mode')).toBeVisible();
  });
});
