import { expect, type Page, type Route, test } from '@playwright/test'

import { openPage, saveVideo } from './helpers'

test.afterEach(saveVideo)

const mockApi = async (page: Page, path: string, respond: (route: Route) => Promise<void>) => {
  await page.route('**/api/v1/auth/csrf', (route) => route.fulfill({ status: 204 }))
  await page.route(`**/api/v1/auth/${path}`, respond)
}

test('Wrong sign-in details are explained at the password', async ({ page }) => {
  const detail = 'The email and password do not match. Check both and try again.'
  await mockApi(page, 'login', (route) => route.fulfill({ json: { code: 'INVALID_CREDENTIALS', detail }, status: 401 }))
  const main = await openPage(page, '/sign-in')
  const password = main.getByLabel('Password', { exact: true })

  await main.getByLabel('Email').fill('alex@example.com')
  await password.fill('wrong-password')
  await password.press('Enter')

  await expect(password).toHaveAccessibleDescription(detail)
  await expect(password).toBeFocused()
  await expect(password).toHaveValue('wrong-password')
})

test('Signing in opens the Dashboard', async ({ page }) => {
  await mockApi(page, 'login', (route) => route.fulfill({ json: { name: 'Alex' } }))
  const main = await openPage(page, '/sign-in')

  await main.getByLabel('Email').fill('alex@example.com')
  await main.getByLabel('Password', { exact: true }).fill('long-password')
  await main.getByRole('button', { name: 'Sign in' }).click()

  await expect(page).toHaveURL(/\/dashboard$/)
})

test('Registration checks the form before it asks the server', async ({ page }) => {
  await page.setViewportSize({ height: 640, width: 320 })
  await mockApi(page, 'register', (route) => route.fulfill({ json: { name: 'Alex' }, status: 201 }))
  const main = await openPage(page, '/register')
  const email = main.getByLabel('Email')
  const password = main.getByLabel('Password', { exact: true })

  await main.getByLabel('Name').fill('Alex')
  await email.fill('alex@example')
  await password.fill('123456')
  await main.getByRole('button', { name: 'Create account' }).click()

  await expect(email).toHaveAccessibleDescription('Enter a full email address, like alex@example.com')
  await expect(password).toHaveAccessibleDescription('Add 4 more characters')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await main.getByRole('button', { name: 'Show password' }).click()
  await expect(password).toHaveAttribute('type', 'text')
  await email.fill('alex@example.com')
  await password.fill('long-password')
  await main.getByRole('button', { name: 'Create account' }).click()

  await expect(page).toHaveURL(/\/dashboard$/)
})
