// Shared helpers for the password specs.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect } from '@playwright/test'

// Well-formed address used by tests that stop at client-side validation or only
// read the page. It is never submitted successfully, so no account is created.
export const VALID_EMAIL = 'qa.password.tests@example.com'

// Inputs are found by their `name` attribute. Label-based lookups are awkward
// here: the show/hide buttons are labelled "Show password" / "Hide password",
// so getByLabel('Password') matches the button as well as the input, and the
// register page has two password fields.
export const SEL = {
  email: 'input[name="email"]',
  password: 'input[name="password"]',
  confirm: 'input[name="confirm"]',
}

// The wrapper that holds one input together with its label, hint and error.
export const field = (page, name) =>
  page.locator('.fa-field', { has: page.locator(SEL[name]) })

export const fieldError = (page, name) => field(page, name).locator('.fa-error')
export const fieldHint = (page, name) => field(page, name).locator('.fa-hint')
export const toggleButton = (page, name) =>
  field(page, name).getByRole('button', { name: /(show|hide) password/i })

// The banner above the form (wrong password, config problems, and so on).
export const formAlert = (page) => page.locator('.fa-alert')

// Type a value and leave the field, which is when the form shows its error.
export async function enter(page, name, value) {
  const input = page.locator(SEL[name])
  await input.fill(value)
  await input.blur()
}

export async function gotoRegister(page) {
  await page.goto('/#/register')
  await page.locator(SEL.password).waitFor({ state: 'visible' })
}

export async function gotoLogin(page) {
  await page.goto('/#/login')
  await page.locator(SEL.password).waitFor({ state: 'visible' })
}

// Counts real sign-up / sign-in requests sent to Firebase, so a test can prove
// that invalid input was stopped in the browser. Listening only, no mocking.
export function trackAuthCalls(page) {
  const calls = []
  page.on('request', (request) => {
    if (/identitytoolkit\.googleapis\.com\/.*accounts:(signUp|signInWithPassword)/.test(request.url())) {
      calls.push(request.url())
    }
  })
  return { count: () => calls.length }
}

// Same .env convention as fixture.js: TEST_EMAIL and TEST_PASSWORD.
export function readTestCredentials() {
  try {
    const env = readFileSync(resolve(process.cwd(), '.env'), 'utf8')
    const email = env.match(/^TEST_EMAIL=(.*)$/m)?.[1]?.trim()
    const password = env.match(/^TEST_PASSWORD=(.*)$/m)?.[1]?.trim()
    return email && password ? { email, password } : null
  } catch {
    return null
  }
}

export { expect }
