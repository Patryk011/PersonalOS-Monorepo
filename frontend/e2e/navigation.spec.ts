import { expect, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

test.beforeEach(({ page }) => mockSession(page))

test.afterEach(saveVideo)

test('The address without a path opens the Dashboard', async ({ page }) => {
  await openPage(page, '/')

  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByRole('heading', { exact: true, level: 1, name: 'Dashboard' })).toBeVisible()
})

test('The sidebar collapses to icons and opens again', async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 1440 })
  await openPage(page, '/dashboard')
  const nav = page.getByRole('navigation', { name: 'Main' })
  const item = nav.getByRole('link', { exact: true, name: 'Dashboard' })

  await expect(item).toHaveAttribute('aria-current', 'page')
  await nav.getByRole('button', { name: 'Toggle sidebar' }).click()
  await expect(item).toBeHidden()
  await nav.getByRole('button', { name: 'Toggle sidebar' }).click()
  await expect(item).toBeVisible()
})

test('A tablet starts with icons only and can open the sidebar', async ({ page }) => {
  await page.setViewportSize({ height: 1112, width: 834 })
  await openPage(page, '/dashboard')
  const nav = page.getByRole('navigation', { name: 'Main' })
  const item = nav.getByRole('link', { exact: true, name: 'Dashboard' })

  await expect(item).toBeHidden()
  await nav.getByRole('button', { name: 'Toggle sidebar' }).click()
  await expect(item).toBeVisible()
})

test('A phone shows the bottom bar and nothing overflows at 320 px', async ({ page }) => {
  await page.setViewportSize({ height: 640, width: 320 })
  await openPage(page, '/dashboard')

  await expect(page.getByRole('link', { exact: true, name: 'Today' })).toBeInViewport()
  await expect(page.getByRole('heading', { exact: true, level: 1, name: 'Today' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('An unknown address leads back to the Dashboard', async ({ page }) => {
  const main = await openPage(page, '/missing')

  await expect(main.getByRole('heading', { name: 'This page does not exist' })).toBeVisible()
  await main.getByRole('link', { name: 'Go to Dashboard' }).click()
  await expect(page).toHaveURL(/\/dashboard$/)
})
