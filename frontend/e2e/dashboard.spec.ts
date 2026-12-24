import { expect, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

test.beforeEach(({ page }) => mockSession(page))

test.afterEach(saveVideo)

test('A new user sees one first step and what will show up later', async ({ page }) => {
  const main = await openPage(page, '/dashboard')

  await expect(main.getByRole('heading', { name: 'Plan your first day' })).toBeVisible()
  await expect(main.getByRole('region', { name: 'Today’s timeline' })).toContainText('Nothing planned yet')
  await expect(main.getByRole('region', { name: 'Top priorities' })).toBeVisible()
  await expect(main.getByRole('region', { name: 'Today so far' })).toContainText('Next payment')
})
