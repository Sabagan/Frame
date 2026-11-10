// Details-modal tests: trailer, meta, cast, languages, translations and close.
// Everything runs against live TMDB data: the grid card that is opened is a
// real popular-movies entry, and the modal fetches its real /movie/:id
// details, /videos, /credits and /translations from the API.
import { test, expect } from './fixture';
import { getLivePopular } from './helpers';

test.describe('Details modal (live data)', () => {
  let card;

  test.beforeAll(async () => {
    const movies = await getLivePopular('movie');
    test.skip(movies.length === 0, 'TMDB returned no usable movie results.');
    card = movies[0];
  });

  function openCard(currentPage) {
    return currentPage
      .getByRole('button', { name: `Open ${card.title}`, exact: true })
      .click();
  }

  test('opens the details modal from a live media card with meta and description', async ({ page }) => {
    openCard(page);

    // Modal art, title and eyebrow come from the live grid item.
    await expect(page.locator('.modal')).toBeVisible();
    await expect(page.locator('.modal-title h2')).toHaveText(card.title);
    await expect(page.locator('.modal-title .eyebrow')).toHaveText('Movie');

    // Meta line: release year derived from the live release_date.
    const year = card.release_date ? card.release_date.slice(0, 4) : '—';
    await expect(page.locator('.detail-meta').first()).toContainText(year);

    // Rating rendered with the same precision the app uses.
    await expect(page.locator('.detail-meta').first()).toContainText(
      card.vote_average ? card.vote_average.toFixed(1) : 'NR',
    );

    // Description: live overview, or the app's fallback for empty overviews.
    const overview = card.overview || 'No overview is available for this title.';
    await expect(page.locator('.modal-body p').first()).toHaveText(overview);
  });

  test('shows the live trailer for the title when one exists', async ({ page }) => {
    openCard(page);

    // The trailer section resolves to a YouTube embed or the app's fallback;
    // both are valid outcomes for live data.
    await expect(
      page
        .locator('.trailer-player iframe')
        .or(page.getByText('No trailer available')),
    ).toBeVisible();
  });

  test('opens the details modal from the hero "View details" button', async ({ page }) => {
    // The hero shows the first popular movie, which is the same card.
    await page.getByRole('button', { name: 'View details' }).first().click();

    await expect(page.locator('.modal')).toBeVisible();
    await expect(page.locator('.modal-title h2')).toHaveText(card.title);
  });

  test('shows live languages, translations, production and cast when available', async ({ page }) => {
    openCard(page);
    await expect(page.locator('.modal')).toBeVisible();

    // Sections are conditional on live data, so assert whichever exist for
    // this title instead of a fixed list.
    const languages = page.locator('.language-pill');
    const translations = page.locator('.translation-pill');
    const castCards = page.locator('.cast-card');

    await expect.soft(languages.first()).toBeVisible();
    expect.soft(await languages.count()).toBeGreaterThan(0);
    await expect.soft(translations.first()).toBeVisible();
    expect.soft(await translations.count()).toBeGreaterThan(0);
    await expect.soft(castCards.first()).toBeVisible();
    expect.soft(await castCards.count()).toBeGreaterThan(0);
  });

  test('closes the modal with the X button', async ({ page }) => {
    openCard(page);
    await expect(page.locator('.modal')).toBeVisible();

    await page
      .locator('.modal')
      .getByRole('button', { name: 'Close', exact: true })
      .click();
    await expect(page.locator('.modal')).toHaveCount(0);
  });

  test('closes the modal by clicking the backdrop', async ({ page }) => {
    openCard(page);
    await expect(page.locator('.modal')).toBeVisible();

    // Clicking the backdrop (outside the .modal child) should close.
    await page.locator('.modal-backdrop').click({ position: { x: 10, y: 10 } });
    await expect(page.locator('.modal')).toHaveCount(0);
  });
});
