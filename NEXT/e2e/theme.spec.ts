import { expect, test } from '@playwright/test'

import { openPage, saveVideo } from './helpers'

test.afterEach(saveVideo)

for (const [colorScheme, background] of [
  ['light', 'rgb(247, 248, 248)'],
  ['dark', 'rgb(15, 17, 18)'],
] as const) {
  test(`The page follows the ${colorScheme} system theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await openPage(page, '/')

    await expect(page.locator('body')).toHaveCSS('background-color', background)
  })
}
