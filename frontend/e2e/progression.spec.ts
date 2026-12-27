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
    saved.targets = { ...saved.targets, mondaySeconds: 21_000, tuesdaySeconds: 21_000 }
    server.suggestion = null
    await route.fulfill({ json: saved.targets })
  })
  await page.route('**/api/v1/focus/progression/deload-week', async (route) => {
    const { weekStart } = route.request().postDataJSON()
    server.deloadWeek = { ...server.deloadWeek, scheduled: true, weekStart }
    await route.fulfill({ json: server.deloadWeek })
  })
  return sent
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: '2027-01-13T10:00:00Z' })
  await mockSession(page)
})

test.afterEach(saveVideo)

test('Daily targets and the long-term direction are changed and saved', async ({ page }) => {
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
  await main.getByLabel('Long-term direction').selectOption('10 h')
  await expect(main.getByRole('heading', { name: 'Long-term direction, 10 h' })).toBeVisible()
  await expect
    .poll(() => sent.at(-1))
    .toMatchObject({ mondaySeconds: 18_000, peakDaySeconds: 36_000, saturdaySeconds: 9000, sundaySeconds: 12_000 })
  expect(sent).toHaveLength(4)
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
  expect(sent).toHaveLength(0)
  await page.reload()
  await expect(main.getByRole('status')).toHaveText('31 h 40 min a week')
})

test('A suggested deload week is moved and planned', async ({ page }) => {
  await mockProgression(page)
  const main = await openPage(page, '/focus/progression')
  const lighter = main.getByRole('region', { name: 'Lighter week' })

  await expect(lighter).toContainText('25–31 January is suggested as a deload week: 18 h, 60% of your usual target.')
  await lighter.getByRole('button', { name: 'Plan deload week' }).click()
  const dialog = page.getByRole('dialog', { name: 'Plan deload week' })
  await expect(dialog.getByLabel('Week')).toHaveValue('2027-01-25')
  await dialog.getByLabel('Week').selectOption('18–24 January')
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(dialog).toBeHidden()
  await expect(lighter).toContainText('18–24 January is planned as a deload week')
  await expect(lighter.getByRole('button', { name: 'Move deload week' })).toBeVisible()
})
