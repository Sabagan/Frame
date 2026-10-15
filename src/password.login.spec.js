// Login page: password handling.
//
// Offline checks (no Firebase call) run everywhere. The "@live-auth" tests send
// a few real sign-in requests with the TEST_EMAIL / TEST_PASSWORD account from
// .env, the same account fixture.js uses. Firebase rate-limits repeated failed
// sign-ins, so skip them when you only need a quick run:
//   npx playwright test password.login --grep-invert @live-auth
import { test, expect } from '@playwright/test'
import { PASSWORD_CASES } from './password.cases.js'
import {
  SEL,
  VALID_EMAIL,
  enter,
  fieldError,
  formAlert,
  gotoLogin,
  readTestCredentials,
  toggleButton,
  trackAuthCalls,
} from './password.helpers.js'

const GENERIC_FAILURE = /incorrect email or password/i

// Passwords the register form rejects. The login form must still accept them
// as input, because accounts made under older rules must not be locked out.
const WEAK_BUT_NOT_EMPTY = PASSWORD_CASES.filter((item) => !item.valid && item.value !== '')

test.describe('Login: password field (no Firebase call)', () => {
  test('LG-01 an empty password blocks submit and asks for one', async ({ page }) => {
    const authCalls = trackAuthCalls(page)
    await gotoLogin(page)

    await enter(page, 'email', VALID_EMAIL)
    await page.getByRole('button', { name: 'Log in' }).click()

    await expect(page).toHaveURL(/#\/login/)
    await expect(fieldError(page, 'password')).toHaveText(/password is required/i)
    await expect(page.locator(SEL.password)).toBeFocused()

    await page.waitForTimeout(250)
    expect(authCalls.count()).toBe(0)
  })

  for (const item of WEAK_BUT_NOT_EMPTY) {
    test(`LG-02 ${item.id} login does not apply the sign-up rules: ${item.label}`, async ({ page }) => {
      await gotoLogin(page)
      await enter(page, 'password', item.value)

      await expect(fieldError(page, 'password')).toHaveCount(0)
      await expect(page.locator(SEL.password)).toHaveAttribute('aria-invalid', 'false')
    })
  }

  test('LG-03 the password field is masked by default and can be revealed', async ({ page }) => {
    await gotoLogin(page)
    const password = page.locator(SEL.password)
    await password.fill('Abcdefg1!')

    await expect(password).toHaveAttribute('type', 'password')
    await toggleButton(page, 'password').click()
    await expect(password).toHaveAttribute('type', 'text')
    await expect(password).toHaveValue('Abcdefg1!')

    await toggleButton(page, 'password').click()
    await expect(password).toHaveAttribute('type', 'password')
  })

  test('LG-04 the password field asks the browser for the saved password', async ({ page }) => {
    await gotoLogin(page)
    await expect(page.locator(SEL.password)).toHaveAttribute('autocomplete', 'current-password')
  })

  test('LG-05 a blocked submit never puts the email or password in the page address', async ({ page }) => {
    await gotoLogin(page)
    await enter(page, 'email', VALID_EMAIL)
    // Empty password: the submit is stopped in the browser, so nothing is sent.
    await page.getByRole('button', { name: 'Log in' }).click()

    await expect(fieldError(page, 'password')).toBeVisible()
    expect(page.url()).not.toContain('password=')
    expect(page.url()).not.toContain('email=')
  })
})

const creds = readTestCredentials()

test.describe('Login: live Firebase checks @live-auth', () => {
  test.skip(!creds, 'No TEST_EMAIL / TEST_PASSWORD in .env.')

  test('LG-10 a wrong password shows the generic message and stays on login', async ({ page }) => {
    const authCalls = trackAuthCalls(page)
    await gotoLogin(page)

    await enter(page, 'email', creds.email)
    await enter(page, 'password', `${creds.password}-wrong1`)
    await page.getByRole('button', { name: 'Log in' }).click()

    await expect(formAlert(page)).toHaveText(GENERIC_FAILURE)
    await expect(page).toHaveURL(/#\/login/)
    // Positive control: the request really did reach Firebase this time.
    expect(authCalls.count()).toBe(1)
  })

  test('LG-11 an unknown email gets the same message as a wrong password', async ({ page }) => {
    await gotoLogin(page)

    await enter(page, 'email', `qa.no.such.user.${Date.now()}@example.com`)
    await enter(page, 'password', 'Abcdefg1!')
    await page.getByRole('button', { name: 'Log in' }).click()

    // Same wording as LG-10, so the form never reveals which emails have accounts.
    await expect(formAlert(page)).toHaveText(GENERIC_FAILURE)
    await expect(page).toHaveURL(/#\/login/)
  })

  test('LG-12 the password is case-sensitive', async ({ page }) => {
    const swapped = [...creds.password]
      .map((ch) => (ch === ch.toLowerCase() ? ch.toUpperCase() : ch.toLowerCase()))
      .join('')
    test.skip(swapped === creds.password, 'TEST_PASSWORD has no letters to change the case of.')

    await gotoLogin(page)
    await enter(page, 'email', creds.email)
    await enter(page, 'password', swapped)
    await page.getByRole('button', { name: 'Log in' }).click()

    await expect(formAlert(page)).toHaveText(GENERIC_FAILURE)
    await expect(page).toHaveURL(/#\/login/)
  })

  test('LG-13 the correct password logs in and opens the browse page', async ({ page }) => {
    await gotoLogin(page)

    await enter(page, 'email', creds.email)
    await enter(page, 'password', creds.password)
    await page.getByRole('button', { name: 'Log in' }).click()

    await expect(page).toHaveURL(/#\/browse/, { timeout: 20_000 })
  })
})
