import { expect, test } from '@playwright/test'

import { mockSession, openPage, profile, saveVideo, settings } from './helpers'

test.beforeEach(({ page }) => mockSession(page))

test.afterEach(saveVideo)

test('A new account is set up before the Dashboard opens', async ({ page }) => {
  const saved: Array<string> = []
  const state = { ...profile, onboardingCompleted: false }
  await page.route('**/api/v1/me', async (route) => {
    Object.assign(state, route.request().method() === 'PATCH' ? route.request().postDataJSON() : {})
    await route.fulfill({ json: state })
  })
  await page.route('**/api/v1/me/settings', (route) =>
    route.fulfill({
      json: { ...settings, dayEndTime: '22:30', dayStartTime: '07:00', ...route.request().postDataJSON() },
    }),
  )
  await page.route(
    /\/api\/v1\/(day-templates|focus\/targets|finance\/(income-sources|recurring-expenses))$/,
    (route) => {
      const request = route.request()
      if (request.method() !== 'GET') {
        saved.push(`${new URL(request.url()).pathname.replace('/api/v1/', '')} ${request.postData()}`)
      }
      return route.fulfill({ json: request.url().endsWith('targets') ? {} : [] })
    },
  )
  const main = await openPage(page, '/dashboard')

  await expect(page).toHaveURL(/\/onboarding$/)
  await expect(page.getByText('Step 1 of 4')).toBeVisible()
  await main.getByRole('checkbox', { name: 'Fitness' }).uncheck()
  await main.getByRole('button', { name: 'Continue' }).click()

  await expect(main).toBeFocused()
  await main.getByLabel('Lunch ends').fill('11:30')
  await main.getByRole('button', { name: 'Continue' }).click()
  await expect(main.getByLabel('Lunch ends')).toHaveAccessibleDescription('Choose a time after lunch starts')
  await main.getByLabel('Lunch ends').fill('12:45')
  await main.getByRole('button', { name: 'Continue' }).click()

  await expect(main.getByLabel('Sessions a day')).toHaveAccessibleDescription('2 h 30 min of focus a day')
  await main.getByLabel('Sessions a day').selectOption('2')
  await main.getByRole('button', { name: 'Continue' }).click()

  await main.getByLabel('Monthly income').fill('8,500.00')
  await main.getByRole('button', { name: 'Finish setup' }).click()

  await expect(page).toHaveURL(/\/dashboard$/)
  expect(saved).toHaveLength(3)
  expect(saved[0]).toContain('"durationSeconds":2700')
  expect(saved[1]).toContain('"mondaySeconds":6000')
  expect(saved[2]).toContain('"dayOfMonth":10,"expectedAmountMinor":850000,"name":"Salary"')
})

test('Setup can be skipped step by step', async ({ page }) => {
  const main = await openPage(page, '/onboarding')
  const skip = main.getByRole('button', { name: 'Skip this step' })

  for (const step of [1, 2, 3, 4]) {
    await expect(page.getByText(`Step ${step} of 4`)).toBeVisible()
    await skip.click()
  }

  await expect(page).toHaveURL(/\/dashboard$/)
})
