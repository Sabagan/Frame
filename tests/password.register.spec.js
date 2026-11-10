// Register page: password rules, confirm password, show/hide and accessibility.
//
// These tests use the plain Playwright `test`, not the one from ./fixture,
// because the fixture signs in before every test and the register page is only
// reachable when logged out.
//
// Nothing here creates an account. Valid passwords are only typed and checked;
// invalid ones are submitted, and the tests prove Firebase was never called.
import { test, expect } from '@playwright/test'
import { CONFIRM_CASES, PASSWORD_CASES, RULE_MESSAGE } from './password.cases.js'
import {
  SEL,
  VALID_EMAIL,
  enter,
  fieldError,
  fieldHint,
  gotoRegister,
  toggleButton,
  trackAuthCalls,
} from './password.helpers.js'

const INVALID_CASES = PASSWORD_CASES.filter((item) => !item.valid)
const GOOD_PASSWORD = 'Abcdefg1!'

test.describe('Register: password rules (every combination)', () => {
  for (const item of PASSWORD_CASES) {
    const outcome = item.valid ? 'is accepted' : 'is rejected'

    test(`${item.id} ${item.group}: ${item.label} ${outcome}`, async ({ page }) => {
      await gotoRegister(page)
      await enter(page, 'password', item.value)

      const input = page.locator(SEL.password)
      const error = fieldError(page, 'password')

      await expect(input).toHaveValue(item.value)

      if (item.valid) {
        await expect(error).toHaveCount(0)
        await expect(input).toHaveAttribute('aria-invalid', 'false')
      } else {
        await expect(error).toBeVisible()
        await expect(error).toHaveText(RULE_MESSAGE[item.rule])
        await expect(input).toHaveAttribute('aria-invalid', 'true')
      }
    })
  }
})

test.describe('Register: rejected passwords are blocked before Firebase', () => {
  for (const item of INVALID_CASES) {
    test(`${item.id} submit is blocked: ${item.label}`, async ({ page }) => {
      const authCalls = trackAuthCalls(page)
      await gotoRegister(page)

      await enter(page, 'email', VALID_EMAIL)
      await enter(page, 'password', item.value)
      await enter(page, 'confirm', item.value)
      await page.getByRole('button', { name: 'Create account' }).click()

      // Still on the register page, with the password error showing and the
      // cursor moved to the field that needs fixing.
      await expect(page).toHaveURL(/#\/register/)
      await expect(fieldError(page, 'password')).toBeVisible()
      await expect(page.locator(SEL.password)).toBeFocused()

      // A sign-up request would be sent right after the click, so a short wait
      // is enough to be sure none went out.
      await page.waitForTimeout(250)
      expect(authCalls.count()).toBe(0)
    })
  }
})

test.describe('Register: confirm password', () => {
  for (const item of CONFIRM_CASES) {
    const outcome = item.valid ? 'is accepted' : 'is rejected'

    test(`${item.id} ${item.label} ${outcome}`, async ({ page }) => {
      await gotoRegister(page)
      await enter(page, 'password', item.password)
      await enter(page, 'confirm', item.confirm)

      const error = fieldError(page, 'confirm')
      if (item.valid) {
        await expect(error).toHaveCount(0)
      } else {
        await expect(error).toBeVisible()
        await expect(error).toHaveText(item.message)
      }
    })
  }

  test('CF-07 changing the password after confirming re-checks the match', async ({ page }) => {
    await gotoRegister(page)
    await enter(page, 'password', GOOD_PASSWORD)
    await enter(page, 'confirm', GOOD_PASSWORD)
    await expect(fieldError(page, 'confirm')).toHaveCount(0)

    await enter(page, 'password', 'Abcdefg2!')
    await expect(fieldError(page, 'confirm')).toHaveText(/do not match/i)
  })

  test('CF-08 correcting the confirmation clears the error', async ({ page }) => {
    await gotoRegister(page)
    await enter(page, 'password', GOOD_PASSWORD)
    await enter(page, 'confirm', 'Abcdefg2!')
    await expect(fieldError(page, 'confirm')).toBeVisible()

    await enter(page, 'confirm', GOOD_PASSWORD)
    await expect(fieldError(page, 'confirm')).toHaveCount(0)
  })
})

test.describe('Register: show and hide password', () => {
  test('SH-01 both password fields are masked by default, each with its own toggle', async ({ page }) => {
    await gotoRegister(page)

    await expect(page.locator(SEL.password)).toHaveAttribute('type', 'password')
    await expect(page.locator(SEL.confirm)).toHaveAttribute('type', 'password')
    await expect(toggleButton(page, 'password')).toHaveAccessibleName('Show password')
    await expect(toggleButton(page, 'confirm')).toHaveAccessibleName('Show password')
  })

  test('SH-02 the toggle reveals and re-masks one field and keeps what was typed', async ({ page }) => {
    await gotoRegister(page)
    const password = page.locator(SEL.password)
    await password.fill(GOOD_PASSWORD)

    await toggleButton(page, 'password').click()
    await expect(password).toHaveAttribute('type', 'text')
    await expect(password).toHaveValue(GOOD_PASSWORD)
    await expect(toggleButton(page, 'password')).toHaveAccessibleName('Hide password')
    await expect(toggleButton(page, 'password')).toHaveAttribute('aria-pressed', 'true')

    // The other field is not affected.
    await expect(page.locator(SEL.confirm)).toHaveAttribute('type', 'password')

    await toggleButton(page, 'password').click()
    await expect(password).toHaveAttribute('type', 'password')
    await expect(password).toHaveValue(GOOD_PASSWORD)
    await expect(toggleButton(page, 'password')).toHaveAccessibleName('Show password')
  })

  test('SH-03 the toggle can be used with the keyboard', async ({ page }) => {
    await gotoRegister(page)
    await page.locator(SEL.password).fill(GOOD_PASSWORD)

    await toggleButton(page, 'password').focus()
    await page.keyboard.press('Enter')
    await expect(page.locator(SEL.password)).toHaveAttribute('type', 'text')
  })
})

test.describe('Register: policy hint and accessibility', () => {
  test('AX-01 the password rules are shown before the user types', async ({ page }) => {
    await gotoRegister(page)
    await expect(fieldHint(page, 'password')).toHaveText(/at least 8 characters.*letter.*number/i)
    await expect(fieldError(page, 'password')).toHaveCount(0)
  })

  test('AX-02 the hint is replaced by the error and comes back once fixed', async ({ page }) => {
    await gotoRegister(page)

    await enter(page, 'password', 'a')
    await expect(fieldError(page, 'password')).toBeVisible()
    await expect(fieldHint(page, 'password')).toHaveCount(0)

    await enter(page, 'password', GOOD_PASSWORD)
    await expect(fieldError(page, 'password')).toHaveCount(0)
    await expect(fieldHint(page, 'password')).toBeVisible()
  })

  test('AX-03 an invalid password is announced and linked to its error', async ({ page }) => {
    await gotoRegister(page)
    await enter(page, 'password', 'abcdefgh')

    const error = fieldError(page, 'password')
    await expect(error).toHaveAttribute('role', 'alert')

    const errorId = await error.getAttribute('id')
    expect(errorId).toBeTruthy()
    await expect(page.locator(SEL.password)).toHaveAttribute('aria-describedby', new RegExp(errorId))
  })

  test('AX-04 password fields ask the browser to suggest a new password', async ({ page }) => {
    await gotoRegister(page)
    await expect(page.locator(SEL.password)).toHaveAttribute('autocomplete', 'new-password')
    await expect(page.locator(SEL.confirm)).toHaveAttribute('autocomplete', 'new-password')
  })

  test('AX-05 an untouched password field shows no error', async ({ page }) => {
    await gotoRegister(page)
    await expect(fieldError(page, 'password')).toHaveCount(0)
    await expect(page.locator(SEL.password)).toHaveAttribute('aria-invalid', 'false')
  })
})
