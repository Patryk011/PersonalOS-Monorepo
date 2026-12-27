import { expect, test } from '@playwright/test'

import { openPage, saveVideo } from './helpers'

test.afterEach(saveVideo)

test('The demo keeps changes in the tab, asks no server and can be left', async ({ page }) => {
  const requests: Array<string> = []
  await page.route('**/api/v1/**', async (route) => {
    requests.push(route.request().url())
    await route.abort()
  })
  const main = await openPage(page, '/sign-in')

  await main.getByRole('button', { name: 'Try the demo' }).click()
  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(main.getByText('Demo with sample data.')).toBeVisible()
  await expect(main.getByText('Write the project proposal').first()).toBeVisible()

  await openPage(page, '/settings/profile')
  const name = main.getByLabel('Name')
  await expect(name).toHaveValue('Alex')
  await name.fill('Sam')
  await main.getByRole('button', { name: 'Save' }).click()
  await expect(main.getByRole('button', { name: 'Save' })).toBeEnabled()
  await page.reload()
  await expect(name).toHaveValue('Sam')

  await openPage(page, '/settings/account')
  await expect(main.getByText('The demo has no account.')).toBeVisible()
  await expect(main.getByRole('button', { name: 'Delete account' })).toBeHidden()

  await main.getByRole('button', { name: 'Leave the demo' }).click()
  await expect(page).toHaveURL(/\/sign-in$/)
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0)
  expect(requests).toEqual([])
})
