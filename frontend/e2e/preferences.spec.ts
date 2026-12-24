import { expect, test } from '@playwright/test'

import { mockSession, openPage, saveVideo, settings } from './helpers'

test.beforeEach(({ page }) => mockSession(page))

test.afterEach(saveVideo)

test('A dark theme applies at once and stays after a reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  const main = await openPage(page, '/settings/appearance')
  const body = page.locator('body')

  await expect(main.getByRole('radio', { name: 'Same as system' })).toBeChecked()
  await main.getByRole('radio', { name: 'Dark' }).check()
  await expect(body).toHaveCSS('background-color', 'rgb(15, 17, 18)')

  await page.route('**/api/v1/me/settings', () => {})
  await page.reload()
  await expect(body).toHaveCSS('background-color', 'rgb(15, 17, 18)')
})

test('A module turned off leaves the menu', async ({ page }) => {
  const main = await openPage(page, '/settings/modules')
  const nav = page.getByRole('navigation', { name: 'Main' })

  await expect(nav.getByText('Fitness OS')).toBeVisible()
  await main.getByRole('switch', { name: 'Fitness OS' }).uncheck()
  await expect(nav.getByText('Fitness OS')).toBeHidden()

  await page.setViewportSize({ height: 640, width: 320 })
  await page.getByRole('link', { name: 'More' }).click()
  await expect(main.getByText('Finance')).toBeVisible()
  await expect(main.getByText('Fitness')).toBeHidden()
})

test('A preference that was not saved goes back and can be tried again', async ({ page }) => {
  const main = await openPage(page, '/settings/preferences')
  const focus = main.getByLabel('Focus session')

  await expect(focus.locator('option:checked')).toHaveText('50 min')
  await page.route('**/api/v1/me/settings', (route) => route.abort())
  await focus.selectOption('25 min')
  await expect(main.getByRole('alert')).toContainText('Your change was not saved.')
  await expect(focus).toHaveValue(String(settings.focusWorkSeconds))

  await page.unroute('**/api/v1/me/settings')
  await page.route('**/api/v1/me/settings', (route) => route.fulfill({ json: settings }))
  const request = page.waitForRequest((sent) => sent.method() === 'PATCH')
  await main.getByRole('button', { name: 'Try again' }).click()
  expect((await request).postDataJSON()).toEqual({ focusWorkSeconds: 1500 })
  await expect(focus).toHaveValue('1500')
  await expect(main.getByRole('alert')).toBeHidden()
})
