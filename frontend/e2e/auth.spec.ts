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

test('A forgotten password leads to an email with a link', async ({ page }) => {
  await mockApi(page, 'password-reset', (route) => route.fulfill({ status: 202 }))
  const main = await openPage(page, '/sign-in')

  await main.getByRole('link', { name: 'Forgot your password?' }).click()
  await main.getByLabel('Email').fill('alex@example.com')
  await main.getByRole('button', { name: 'Send reset link' }).click()

  await expect(main.getByRole('heading', { name: 'Check your email' })).toBeVisible()
  await expect(main.getByText('If alex@example.com has an account')).toBeVisible()
  await expect(main.getByRole('button', { name: 'Send it again' })).toBeVisible()
})

test('The link from the email sets a new password', async ({ page }) => {
  const requests: Array<unknown> = []
  await mockApi(page, 'password-reset/confirm', async (route) => {
    requests.push(route.request().postDataJSON())
    await route.fulfill({ status: 204 })
  })
  const main = await openPage(page, '/reset-password?token=abc')
  const repeated = main.getByLabel('Repeat new password')

  await main.getByLabel('New password', { exact: true }).fill('long-password')
  await repeated.fill('long-passwort')
  await main.getByRole('button', { name: 'Save password' }).click()
  await expect(repeated).toHaveAccessibleDescription('The passwords are different. Type the second one again.')
  expect(requests).toEqual([])

  await repeated.fill('long-password')
  await main.getByRole('button', { name: 'Save password' }).click()
  await expect(page).toHaveURL(/\/sign-in$/)
  expect(requests).toEqual([{ password: 'long-password', token: 'abc' }])
})

test('An expired link is explained and offers a new one', async ({ page }) => {
  const detail = 'This password reset link is invalid or has expired.'
  await mockApi(page, 'password-reset/confirm', (route) =>
    route.fulfill({ json: { code: 'INVALID_RESET_TOKEN', detail }, status: 400 }),
  )
  const main = await openPage(page, '/reset-password?token=old')

  await main.getByLabel('New password', { exact: true }).fill('long-password')
  await main.getByLabel('Repeat new password').fill('long-password')
  await main.getByRole('button', { name: 'Save password' }).click()
  await expect(main.getByRole('alert')).toHaveText(detail)

  await main.getByRole('link', { name: 'Get a new link' }).click()
  await expect(main.getByRole('button', { name: 'Send reset link' })).toBeVisible()
})

test.describe('Before scripts load', () => {
  test.use({ javaScriptEnabled: false })

  test('A sent form keeps the password out of the address', async ({ page }) => {
    await page.goto('/sign-in')
    const main = page.getByRole('main')

    await main.getByLabel('Password', { exact: true }).fill('long-password')
    await main.getByRole('button', { name: 'Sign in' }).click()

    await expect(page).toHaveURL(/\/sign-in$/)
  })
})
