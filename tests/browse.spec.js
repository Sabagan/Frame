// Core browse / discover tests for the Frame app, run against live TMDB data.
// Expectations are derived from the same /movie/popular and /tv/popular
// payloads the app fetches, so no titles are hardcoded. Every test gets a
// guest-signed-in page with the live grid loaded from the shared fixture.
import { test, expect } from './fixture';
import { getLivePopular } from './helpers';

test.describe('Browse page (live popular movies)', () => {
  let liveMovies;
  let liveShows;

  test.beforeAll(async () => {
    liveMovies = await getLivePopular('movie');
    liveShows = await getLivePopular('tv');

    test.skip(liveMovies.length === 0, 'TMDB returned no usable movie results.');
    test.skip(liveShows.length === 0, 'TMDB returned no usable TV results.');
  });

  test('shows the popular movies grid with live titles', async ({ page }) => {
    const expected = liveMovies
      .slice(0, 3)
      .map((item) => item.title)
      .filter(Boolean);

    for (const title of expected) {
      await expect(
        page.getByRole('button', { name: `Open ${title}`, exact: true }),
      ).toBeVisible();
    }
  });

  test('switches to TV shows and loads the live TV grid', async ({ page }) => {
    await page.getByRole('button', { name: 'TV Shows' }).click();

    const expected = liveShows
      .slice(0, 3)
      .map((item) => item.name)
      .filter(Boolean);

    for (const name of expected) {
      await expect(
        page.getByRole('button', { name: `Open ${name}`, exact: true }),
      ).toBeVisible();
    }
  });

  test('clearing the search restores the live popular grid', async ({ page }) => {
    const firstCard = page.locator('.media-grid .media-card').first();
    await expect(firstCard).toBeVisible();

    // Search for something that reliably returns live results.
    await page.getByLabel('Search').fill('inception');
    await page.keyboard.press('Enter');
    await expect(
      page.getByRole('heading', { name: /Results for/ }),
    ).toBeVisible();

    // Clear it and confirm we are back on the live popular grid.
    await page.getByRole('button', { name: 'Clear search' }).click();
    await expect(
      page.getByRole('heading', { name: /Results for/ }),
    ).toBeHidden();
    await expect(firstCard).toBeVisible();
  });

  test('shows the empty state for searches with no live results', async ({ page }) => {
    await page.getByLabel('Search').fill('nonsensical gibberish');
    await page.keyboard.press('Enter');

    await expect(page.getByText('No titles found')).toBeVisible();
    await expect(page.getByText('Try another search.')).toBeVisible();
  });

  test('shows live ratings on the first grid card', async ({ page }) => {
    const rating = page.locator('.media-card .rating').first();
    await expect(rating).toBeVisible();

    // Live popular titles render a one-decimal rating or "NR".
    await expect(rating).toContainText(/\d|\d\.\d|NR/);
  });

  test('redirects unauthenticated visitors from /browse to the login page', async ({ browser }) => {
    // Fresh, unauthenticated page (bypasses the guest session entirely).
    const freshPage = await browser.newPage();
    try {
      await freshPage.goto('/#/browse');
      // No Firebase session: the ProtectedRoute must bounce us.
      await expect(freshPage).toHaveURL(/#\/login/);
    } finally {
      await freshPage.close();
    }
  });
});
