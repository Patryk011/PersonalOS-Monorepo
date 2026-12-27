import { expect, type Page, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

const targets = {
  configured: true,
  deloadWeek: false,
  effectiveFrom: '2027-01-04',
  fridaySeconds: 18_000,
  id: 'targets',
  mondaySeconds: 18_000,
  peakDaySeconds: null,
  saturdaySeconds: 12_000,
  sundaySeconds: 6000,
  thursdaySeconds: 18_000,
  tuesdaySeconds: 18_000,
  wednesdaySeconds: 18_000,
}

const toSuggestion = (days: typeof targets) => ({
  ...days,
  id: 'suggestion',
  kind: 'INCREASE',
  mondaySeconds: days.mondaySeconds + 3000,
  tuesdaySeconds: days.tuesdaySeconds + 3000,
  weeklyTotalSeconds:
    days.mondaySeconds +
    days.tuesdaySeconds +
    days.wednesdaySeconds +
    days.thursdaySeconds +
    days.fridaySeconds +
    days.saturdaySeconds +
    days.sundaySeconds +
    6000,
  weekStart: '2027-01-11',
})

const mockProgression = async (page: Page) => {
  const sent: Array<object> = []
  const server = {
    deloadWeek: { scheduled: false, targetSeconds: 64_800, weekStart: '2027-01-25' },
    lastWeek: { actualSeconds: 96_000, targetSeconds: 100_800 },
    suggestion: toSuggestion(targets) as null | object,
  }
  const saved = { targets }

  await page.route('**/api/v1/focus/progression', (route) => route.fulfill({ json: server }))
  await page.route('**/api/v1/focus/targets', async (route) => {
    if (route.request().method() === 'PUT') {
      sent.push(route.request().postDataJSON())
      saved.targets = { ...saved.targets, ...route.request().postDataJSON() }
      server.suggestion = server.suggestion && toSuggestion(saved.targets)
    }
    await route.fulfill({ json: saved.targets })
  })
  await page.route('**/api/v1/focus/progression/suggestions/suggestion/accept', async (route) => {
    server.suggestion = null
    await route.fulfill({ json: saved.targets })
  })
  return sent
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: '2027-01-13T10:00:00Z' })
  await mockSession(page)
})

test.afterEach(saveVideo)

test('Daily targets are changed and saved', async ({ page }) => {
  await page.setViewportSize({ height: 800, width: 320 })
  const sent = await mockProgression(page)
  const main = await openPage(page, '/focus/progression')
  const days = main.getByRole('region', { name: 'Target for each day' })

  await expect(days.getByRole('status')).toHaveText('30 h a week')
  await days.getByRole('button', { name: 'Add a session on Sunday' }).dblclick()
  await days.getByRole('button', { name: 'Remove a session on Saturday' }).click()
  await expect(days.getByRole('listitem').filter({ hasText: 'Sunday' })).toContainText('3 h 20 min')
  await expect(days.getByRole('status')).toHaveText('30 h 50 min a week')
  await expect(main.getByRole('region', { name: 'Try 32 h 30 min this week?' })).toContainText(
    'The suggestion adds one session on Monday and one on Tuesday.',
  )
  await expect
    .poll(() => sent.at(-1))
    .toMatchObject({ mondaySeconds: 18_000, saturdaySeconds: 9000, sundaySeconds: 12_000 })
  expect(sent).toHaveLength(3)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('A higher target is accepted', async ({ page }) => {
  const sent = await mockProgression(page)
  const main = await openPage(page, '/focus/progression')
  const card = main.getByRole('region', { name: 'Try 31 h 40 min this week?' })

  await expect(card).toContainText('26 h 40 min of 28 h, 95% of the target')
  await expect(card.getByRole('button', { name: 'Keep 30 h' })).toBeVisible()
  await card.getByRole('button', { name: 'Accept 31 h 40 min' }).click()
  await expect(card).toBeHidden()
  await expect(main.getByRole('status')).toHaveText('31 h 40 min a week')
  await expect.poll(() => sent).toHaveLength(1)
  await page.reload()
  await expect(main.getByRole('status')).toHaveText('31 h 40 min a week')
})
