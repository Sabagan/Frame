# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: detailsModal.spec.js >> Details modal (live data) >> opens the details modal from a live media card with meta and description
- Location: tests\detailsModal.spec.js:23:3

# Error details

```
Error: Guest sign-in failed and no TEST_EMAIL/TEST_PASSWORD found in .env to fall back on.
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - main [ref=e5]:
    - generic [ref=e6]:
      - link "Frame home" [ref=e7] [cursor=pointer]:
        - /url: "#/"
        - generic [ref=e13]: Frame
      - heading "Welcome back" [level=1] [ref=e14]
      - paragraph [ref=e15]: Log in to keep discovering movies and shows.
      - generic [ref=e16]:
        - generic [ref=e17]:
          - generic [ref=e18]: Email
          - textbox "Email" [ref=e19]
        - generic [ref=e20]:
          - generic [ref=e21]: Password
          - generic [ref=e22]:
            - textbox "Password" [ref=e23]
            - button "Show password" [ref=e24] [cursor=pointer]
        - generic [ref=e28] [cursor=pointer]:
          - checkbox "Remember me on this device" [checked] [ref=e29]
          - generic [ref=e30]: Remember me on this device
        - button "Log in" [ref=e31] [cursor=pointer]
      - separator [ref=e32]:
        - generic [ref=e33]: or
      - generic [ref=e34]:
        - button "Continue with Google" [ref=e35] [cursor=pointer]
        - button "Continue as guest" [ref=e41] [cursor=pointer]
      - paragraph [ref=e42]: Guest sessions are temporary and are deleted when you log out or close the browser.
      - paragraph [ref=e43]:
        - text: New to Frame?
        - link "Create an account" [ref=e44] [cursor=pointer]:
          - /url: "#/register"
  - contentinfo [ref=e45]:
    - paragraph [ref=e46]:
      - text: Movie and TV data provided by
      - link "TMDB" [ref=e47] [cursor=pointer]:
        - /url: https://www.themoviedb.org/
      - text: . This product uses the TMDB API but is not endorsed or certified by TMDB.
    - link "FAQ" [ref=e48] [cursor=pointer]:
      - /url: "#/faq"
```

# Test source

```ts
  1  | import { test as base, expect } from '@playwright/test'
  2  | import { readFileSync } from 'node:fs'
  3  | import { resolve } from 'node:path'
  4  | 
  5  | // Shared setup for the Frame app tests.
  6  | //
  7  | // The `page` fixture is overridden so every test automatically gets a
  8  | // signed-in browser on /#/browse with the first live TMDB card rendered.
  9  | // No mocks, no fixtures — real network only.
  10 | export const test = base.extend({
  11 |   page: async ({ page }, use) => {
  12 |     await signIn(page)
  13 | 
  14 |     // Wait until the live grid actually has content so assertions don't
  15 |     // race the initial TMDB fetch.
  16 |     await page
  17 |       .locator('.media-grid .media-card')
  18 |       .first()
  19 |       .waitFor({ state: 'visible' })
  20 | 
  21 |     await use(page)
  22 |   },
  23 | 
  24 |   // Alias kept for the existing search specs; same signed-in live page.
  25 |   browsedPage: ({ page }, use) => use(page),
  26 | })
  27 | 
  28 | function readTestCredentials() {
  29 |   try {
  30 |     const env = readFileSync(resolve(process.cwd(), '.env'), 'utf8')
  31 |     const email = env.match(/^TEST_EMAIL=(.*)$/m)?.[1]?.trim()
  32 |     const password = env.match(/^TEST_PASSWORD=(.*)$/m)?.[1]?.trim()
  33 |     return email && password ? { email, password } : null
  34 |   } catch {
  35 |     return null
  36 |   }
  37 | }
  38 | 
  39 | // Sign in through the UI. Prefer the guest button; when Firebase
  40 | // rate-limits anonymous sign-ups from test bursts, fall back to the test
  41 | // account credentials from .env so live-data runs stay unblocked.
  42 | export async function signIn(page) {
  43 |   await page.goto('/#/login')
  44 | 
  45 |   const creds = readTestCredentials()
  46 |   if (!creds) {
> 47 |     throw new Error(
     |           ^ Error: Guest sign-in failed and no TEST_EMAIL/TEST_PASSWORD found in .env to fall back on.
  48 |       'Guest sign-in failed and no TEST_EMAIL/TEST_PASSWORD found in .env to fall back on.',
  49 |     )
  50 |   }
  51 | 
  52 |   if (creds) {
  53 |     await page.getByLabel('Email').fill(creds.email)
  54 |     await page.getByRole('textbox', { name: 'Password' }).fill(creds.password)
  55 |     await page.getByRole('button', { name: 'Log in' }).click()
  56 |     await expect(page).toHaveURL(/#\/browse/, { timeout: 20_000 })
  57 |   } else {
  58 |     // Unknown failure: surface the original URL expectation.
  59 |     await expect(page).toHaveURL(/#\/browse/, { timeout: 5_000 })
  60 |   }
  61 | }
  62 | 
  63 | // Guest-sign-in helper kept for specs that build their own sessions.
  64 | export async function guestLogin(page) {
  65 |   await page.goto('/#/login')
  66 |   await page.getByRole('button', { name: 'Continue as guest' }).click()
  67 |   await expect(page).toHaveURL(/#\/browse/, { timeout: 20_000 })
  68 | }
  69 | 
  70 | export { expect }
  71 | 
```