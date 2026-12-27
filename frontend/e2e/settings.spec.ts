import { expect, test } from '@playwright/test'

import { mockSession, openPage, profile, saveVideo } from './helpers'

test.beforeEach(({ page }) => mockSession(page))

test.afterEach(saveVideo)

test('A new name is saved and shows in the header', async ({ page }) => {
  await page.route('**/api/v1/me', async (route) => {
    const change = route.request().method() === 'PATCH' ? route.request().postDataJSON() : {}
    await route.fulfill({ json: { ...profile, ...change } })
  })
  const main = await openPage(page, '/dashboard')
  const nav = page.getByRole('navigation', { name: 'Main' })

  await nav.getByRole('link', { name: 'Settings' }).click()
  await expect(main.getByRole('heading', { name: 'Profile' })).toBeVisible()
  await expect(main.getByLabel('Email')).toHaveValue('alex@example.com')
  await main.getByLabel('Name').fill('')
  await main.getByRole('button', { name: 'Save changes' }).click()
  await expect(main.getByLabel('Name')).toHaveAccessibleDescription('Enter your name')

  await main.getByLabel('Name').fill('Robin')
  await main.getByRole('button', { name: 'Save changes' }).click()
  await expect(main.getByRole('status')).toHaveText('Changes saved')
  await expect(page.getByRole('link', { name: 'Your profile' })).toHaveText('R')
})

test('A phone reaches the account through More and can sign out', async ({ page }) => {
  await page.setViewportSize({ height: 640, width: 320 })
  await page.route('**/api/v1/auth/logout', (route) => route.fulfill({ status: 204 }))
  const main = await openPage(page, '/dashboard')

  await page.getByRole('link', { name: 'More' }).click()
  await main.getByRole('link', { name: 'Settings' }).click()
  await main.getByRole('link', { name: 'Account' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Account' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Back to settings' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await main.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL(/\/sign-in$/)
})

test('A wrong current password is explained, then the new one is saved', async ({ page }) => {
  const message = 'The current password is incorrect'
  await page.route('**/api/v1/me/password', async (route) => {
    if (route.request().postDataJSON().currentPassword === 'long-password') {
      await route.fulfill({ status: 204 })
      return
    }
    const errors = [{ code: 'INVALID_CURRENT_PASSWORD', field: 'currentPassword', message }]
    await route.fulfill({ json: { code: 'INVALID_CURRENT_PASSWORD', errors }, status: 400 })
  })
  const main = await openPage(page, '/settings/account')
  const dialog = page.getByRole('dialog', { name: 'Change password' })
  const current = dialog.getByLabel('Current password', { exact: true })

  await main.getByRole('button', { name: 'Change password' }).click()
  await expect(current).toBeFocused()
  await current.fill('wrong-password')
  await dialog.getByLabel('New password', { exact: true }).fill('longer-password')
  await dialog.getByRole('button', { name: 'Save password' }).click()
  await expect(current).toHaveAccessibleDescription(message)

  await current.fill('long-password')
  await dialog.getByRole('button', { name: 'Save password' }).click()
  await expect(dialog).toBeHidden()
  await expect(main.getByText('Your new password is saved')).toBeVisible()
})

test('An account is deleted only after typing DELETE', async ({ page }) => {
  const main = await openPage(page, '/settings/account')
  const open = main.getByRole('button', { name: 'Delete account' })
  const dialog = page.getByRole('dialog', { name: 'Delete your account?' })
  const submit = dialog.getByRole('button', { name: 'Delete account' })

  await open.click()
  await expect(submit).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(open).toBeFocused()

  await open.click()
  await dialog.getByLabel('Type DELETE to confirm').fill('DELETE')
  const request = page.waitForRequest((sent) => sent.method() === 'DELETE')
  await submit.click()
  expect((await request).postDataJSON()).toEqual({ confirmation: 'DELETE' })
  await expect(page).toHaveURL(/\/sign-in$/)
})

test('All entries can be exported', async ({ page }) => {
  await page.route('**/api/v1/me/export', (route) => route.fulfill({ status: 500 }))
  const main = await openPage(page, '/settings/account')
  const exportButton = main.getByRole('button', { name: 'Export data' })

  await exportButton.click()
  await expect(main.getByText('The file was not made. Try again in a moment.')).toBeVisible()

  await page.unroute('**/api/v1/me/export')
  await page.route('**/api/v1/me/export', (route) =>
    route.fulfill({ body: 'PK', contentType: 'application/zip', status: 200 }),
  )
  const download = page.waitForEvent('download')
  await exportButton.click()

  expect((await download).suggestedFilename()).toMatch(/^personal-os-\d{4}-\d{2}-\d{2}\.zip$/)
  await expect(main.getByText('The file is in your downloads')).toBeVisible()
})
