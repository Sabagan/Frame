import { test as base, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Shared setup for the Frame app tests.
//
// The `page` fixture is overridden so every test automatically gets a
// signed-in browser on /#/browse with the first live TMDB card rendered.
// No mocks, no fixtures — real network only.
export const test = base.extend({
  page: async ({ page }, use) => {
    await signIn(page)

    // Wait until the live grid actually has content so assertions don't
    // race the initial TMDB fetch.
    await page
      .locator('.media-grid .media-card')
      .first()
      .waitFor({ state: 'visible' })

    await use(page)
  },

  // Alias kept for the existing search specs; same signed-in live page.
  browsedPage: ({ page }, use) => use(page),
})

function readTestCredentials() {
  // First, check environment variables (GutHub Actions, CI, etc.)
  const emailFromEnv = process.env.TEST_EMAIL
  const passwordFromEnv = process.env.TEST_PASSWORD

  if (emailFromEnv && passwordFromEnv) {
    return { email: emailFromEnv, password: passwordFromEnv }
  }

  // Fall back to local .env file
  try {
    const env = readFileSync(resolve(process.cwd(), '.env'), 'utf8')
    const email = env.match(/^TEST_EMAIL=(.*)$/m)?.[1]?.trim()
    const password = env.match(/^TEST_PASSWORD=(.*)$/m)?.[1]?.trim()
    return email && password ? { email, password } : null
  } catch {
    return null
  }
}

// Sign in through the UI. Prefer the guest button; when Firebase
// rate-limits anonymous sign-ups from test bursts, fall back to the test
// account credentials from .env so live-data runs stay unblocked.
export async function signIn(page) {
  await page.goto('/#/login')

  const creds = readTestCredentials()
  if (!creds) {
    throw new Error(
      'Guest sign-in failed and no TEST_EMAIL/TEST_PASSWORD found. Check GitHub Actions or your local .env file.',
    )
  }

  if (creds) {
    await page.getByLabel('Email').fill(creds.email)
    await page.getByRole('textbox', { name: 'Password' }).fill(creds.password)
    await page.getByRole('button', { name: 'Log in' }).click()
    await expect(page).toHaveURL(/#\/browse/, { timeout: 20_000 })
  } else {
    // Unknown failure: surface the original URL expectation.
    await expect(page).toHaveURL(/#\/browse/, { timeout: 5_000 })
  }
}

// Guest-sign-in helper kept for specs that build their own sessions.
export async function guestLogin(page) {
  await page.goto('/#/login')
  await page.getByRole('button', { name: 'Continue as guest' }).click()
  await expect(page).toHaveURL(/#\/browse/, { timeout: 20_000 })
}

export { expect }
