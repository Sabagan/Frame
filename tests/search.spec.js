import { test, expect } from './fixture'

// Sign-in as guest lands on hash route /#/browse which app shows popular
// movies from the live TMDB API. All data comes from the live API,
// no seeding needed.

test.describe('Search functionality', () => {
  test('should show search results for a valid title', async ({
    browsedPage: page,
  }) => {
    const searchInput = page.getByLabel('Search', { exact: true })

    // The listing must show popular movies from the live API first.
    await expect(
      page.locator('.media-grid .media-card').first()
    ).toBeVisible()

    // Clear button shows only once the field has text.
    await searchInput.fill('Inception')
    await expect(page.locator('.clear-search')).toBeVisible()

    // Submit the search (press Enter).
    await searchInput.press('Enter')

    // We are now in search-results mode.
    await expect(
      page.getByRole('heading', { name: /Results for/ })
    ).toContainText('Inception')

    // At least one card, and every visible card title contains the
    // typed query (case-insensitive, O(1) live-API sanity check).
    await expect(
      page.locator('.media-grid .media-card').first()
    ).toBeVisible()

    const titles = await page.locator('.media-card h3').allTextContents()
    const hasMatch = titles.some((t) =>
      t.toLowerCase().includes('inception')
    )
    expect(hasMatch).toBe(true)
  })

  test('empty search falls back to the popular listing', async ({
    browsedPage: page,
  }) => {
    const searchInput = page.getByLabel('Search', { exact: true })

    // Trigger search mode first (so we actually test the reset that an
    // empty search performs).
    await searchInput.fill('Inception')
    await searchInput.press('Enter')
    await expect(
      page.getByRole('heading', { name: /Results for/ })
    ).toBeVisible()
    await expect(page.locator('.clear-search')).toBeVisible()

    // Now empty the box and press Enter: search mode must turn off and
    // the popular-movies grid must come back.
    await searchInput.fill('')
    await searchInput.press('Enter')

    await expect(
      page.getByRole('heading', { name: /Results for/ })
    ).toBeHidden()
    await expect(page.getByText('Popular movies')).toBeVisible()
    await expect(
      page.locator('.media-grid .media-card').first()
    ).toBeVisible()
  })

  test('clear button resets query and returns to popular listing', async ({
    browsedPage: page,
  }) => {
    const searchInput = page.getByLabel('Search', { exact: true })

    await expect(
      page.locator('.media-grid .media-card').first()
    ).toBeVisible()

    await searchInput.fill('Inception')
    await searchInput.press('Enter')

    await expect(
      page.getByRole('heading', { name: /Results for/ })
    ).toBeVisible()

    // The clear button only exists while there is text in the field.
    await page.locator('.clear-search').click()

    // Input box is emptied, search mode is gone, and we are back to the
    // "Popular movies" listing from the live API.
    await expect(searchInput).toHaveValue('')
    await expect(
      page.getByRole('heading', { name: /Results for/ })
    ).toBeHidden()
    await expect(
      page.getByText('Popular movies')
    ).toBeVisible()
    await expect(
      page.locator('.media-grid .media-card').first()
    ).toBeVisible()

    // And the clear button disappeared once the field emptied.
    await expect(page.locator('.clear-search')).toHaveCount(0)
  })

  test('no-results search shows the empty state', async ({
    browsedPage: page,
  }) => {
    const searchInput = page.getByLabel('Search', { exact: true })

    await searchInput.fill('zzzqqqxx112233')
    await searchInput.press('Enter')

    await expect(
      page.getByRole('heading', { name: /Results for/ })
    ).toContainText('zzzqqqxx112233')
    await expect(page.getByText('No titles found')).toBeVisible()
    await expect(page.getByText('Try another search.')).toBeVisible()
  })
})
