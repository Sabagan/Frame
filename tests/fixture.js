import { test as base, expect } from '@playwright/test'

// Shared setup: sign in as guest, then wait for TMDB "Popular movies"
// data from the live API (no seeded fixtures/fakes — real network only).
export const test = base.extend({
  browsedPage: async ({ page }, use) => {
    await page.goto('/#/login')

    await page.getByRole('button', { name: 'Continue as guest' }).click()
    await expect(page).toHaveURL(/#\/browse/)

    await use(page)
  },
})

export { expect }
