import { expect, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

test.beforeEach(({ page }) => mockSession(page))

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

test('Text grows with the window within set limits', async ({ page }) => {
  await openPage(page, '/sign-in')

  for (const [width, fontSize] of [
    [320, '14px'],
    [360, '14px'],
    [1440, '16px'],
    [1920, '18px'],
    [2560, '18px'],
  ] as const) {
    await page.setViewportSize({ height: 900, width })
    await expect(page.locator('html')).toHaveCSS('font-size', fontSize)
  }
})
