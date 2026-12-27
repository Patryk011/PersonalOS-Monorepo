import { expect, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

test.afterEach(saveVideo)

test('A signed-out visitor is asked to sign in and never sees the Dashboard', async ({ page }) => {
  await mockSession(page)
  await page.route('**/api/v1/me', async (route) => {
    await expect(page.getByText('Loading your day…')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Plan your first day' })).toBeHidden()
    await route.fulfill({ json: { code: 'UNAUTHENTICATED' }, status: 401 })
  })
  await openPage(page, '/dashboard')

  await expect(page).toHaveURL(/\/sign-in$/)
})

test('A failed connection can be tried again', async ({ page }) => {
  await page.route('**/api/v1/me', (route) => route.abort())
  const main = await openPage(page, '/dashboard')

  await expect(main.getByRole('heading', { name: 'We could not load this page' })).toBeVisible({ timeout: 10_000 })
  await mockSession(page)
  await main.getByRole('button', { name: 'Try again' }).click()

  await expect(main.getByRole('heading', { name: 'Plan your first day' })).toBeVisible()
})

test('Losing the connection is shown until it returns', async ({ context, page }) => {
  await mockSession(page)
  const main = await openPage(page, '/settings/modules')
  const banner = main.getByText('You are offline. Changes cannot be saved until you reconnect.')
  await expect(main.getByRole('switch', { name: 'Focus OS' })).toBeVisible()

  await context.setOffline(true)
  await expect(banner).toBeVisible()

  const reloading = page.waitForRequest('**/api/v1/me/settings')
  await context.setOffline(false)
  await expect(banner).toBeHidden()
  await reloading
})
