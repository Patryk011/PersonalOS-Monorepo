import { expect, test } from '@playwright/test'

import { mockSession, openPage, saveVideo, settings } from './helpers'

test.afterEach(saveVideo)

test('Phones find everything they need to install the app', async ({ page }) => {
  await mockSession(page)
  await openPage(page, '/sign-in')

  const manifestPath = await page.locator('link[rel="manifest"]').getAttribute('href')
  const manifest = await (await page.request.get(manifestPath ?? '')).json()
  expect(manifest).toMatchObject({ display: 'standalone', name: 'Personal OS', start_url: '/dashboard' })

  const appleIcon = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')
  const icons: Array<string> = manifest.icons.map(({ src }: { src: string }) => src)
  for (const path of [...icons, appleIcon ?? '']) {
    const response = await page.request.get(path)
    expect(response.status(), path).toBe(200)
    expect(response.headers()['content-type'], path).toBe('image/png')
  }
})

test('The status bar takes the colour of the chosen theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await mockSession(page)
  await page.route('**/api/v1/me/settings', (route) => route.fulfill({ json: { ...settings, theme: 'DARK' } }))
  await openPage(page, '/dashboard')

  const statusBar = page.locator('meta[name="theme-color"][media*="light"]')
  await expect(statusBar).toHaveAttribute('content', 'rgb(14, 14, 16)')
})
