import { expect, type Page, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

test.beforeEach(({ page }) => page.clock.setFixedTime('2027-01-13T10:18:00Z'))

test.afterEach(saveVideo)

const habit = {
  bestStreak: 20,
  currentStreak: 12,
  days: [
    { date: '2027-01-07', status: 'DONE' },
    { date: '2027-01-08', status: 'DONE' },
    { date: '2027-01-09', status: 'OFF' },
    { date: '2027-01-10', status: 'OFF' },
    { date: '2027-01-11', status: 'SKIPPED' },
    { date: '2027-01-12', status: 'MISSED' },
    { date: '2027-01-13', status: 'PENDING' },
  ],
  id: '7f0c9c1e-6f0e-4b0e-9a55-0d6f3f1f7a10',
  name: 'Read 20 pages',
  scheduledDays: [1, 2, 3, 4, 5],
  source: 'MANUAL',
  startDate: '2026-12-01',
}

const startDemo = async (page: Page) => {
  const main = await openPage(page, '/sign-in')
  await main.getByRole('button', { name: 'Try the demo' }).click()
  await expect(page).toHaveURL(/\/dashboard$/)
  return main
}

test('A tap saves the day at once and a failed save goes back and can be repeated', async ({ page }) => {
  await mockSession(page)
  const queries: Array<string> = []
  const changes: Array<unknown> = []
  let day = habit.days.at(-1)
  let isDown = true
  await page.route('**/api/v1/habits?*', async (route) => {
    queries.push(new URL(route.request().url()).search)
    await route.fulfill({ json: [{ ...habit, days: [...habit.days.slice(0, -1), day] }] })
  })
  await page.route('**/api/v1/habits/*/days/*', async (route) => {
    if (isDown) {
      await route.fulfill({ status: 503 })
      return
    }
    const body = route.request().postDataJSON()
    changes.push([route.request().method(), new URL(route.request().url()).pathname.split('/').slice(-3), body])
    day = { date: '2027-01-13', status: body?.status ?? 'PENDING' }
    await route.fulfill({ json: { ...habit, days: [day] } })
  })
  const main = await openPage(page, '/habits')
  const card = main.getByRole('region', { name: 'Read 20 pages' })

  await expect(card.getByText('Mon, Tue, Wed, Thu, Fri')).toBeVisible()
  await expect(card.getByText('12 in a row')).toBeVisible()
  await expect(card.getByRole('button', { name: /Saturday|Sunday/ })).toHaveCount(0)
  expect(queries[0]).toBe('?from=2027-01-07&to=2027-01-13')

  await card.getByRole('button', { name: 'Wednesday, not done yet' }).click()
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
  await expect(card.getByRole('button', { name: 'Wednesday, not done yet' })).toBeVisible()

  isDown = false
  await page.getByRole('button', { name: 'Try again' }).click()
  await card.getByRole('button', { name: 'Wednesday, done' }).click()
  await card.getByRole('button', { name: 'Wednesday, skipped' }).click()
  await expect(card.getByRole('button', { name: 'Wednesday, not done yet' })).toBeVisible()
  await expect.poll(() => changes).toHaveLength(3)
  expect(changes).toEqual([
    ['PUT', [habit.id, 'days', '2027-01-13'], { status: 'DONE' }],
    ['PUT', [habit.id, 'days', '2027-01-13'], { status: 'SKIPPED' }],
    ['DELETE', [habit.id, 'days', '2027-01-13'], null],
  ])
})

test('A habit is added, ticked off on the Dashboard, edited and deleted', async ({ page }) => {
  const main = await startDemo(page)
  await openPage(page, '/habits')

  await main.getByRole('button', { name: 'Add habit' }).click()
  const addDialog = page.getByRole('dialog', { name: 'Add habit' })
  await addDialog.getByRole('button', { name: 'Add habit' }).click()
  await expect(addDialog.getByText('Enter a name')).toBeVisible()
  await expect(addDialog.getByLabel('Name')).toBeFocused()
  await addDialog.getByLabel('Name').fill('Walk')
  for (const day of ['Monday', 'Tuesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']) {
    await addDialog.getByLabel(day).uncheck()
  }
  await addDialog.getByRole('button', { name: 'Add habit' }).click()
  await expect(main.getByRole('region', { name: 'Walk' }).getByText('No streak yet')).toBeVisible()

  await openPage(page, '/dashboard')
  const today = main.getByRole('region', { name: 'Habits' })
  await today.getByRole('checkbox', { name: 'Walk' }).check()
  await expect(today.getByText('1 in a row', { exact: true })).toBeVisible()
  await expect(today.getByRole('checkbox', { name: 'Meditate' })).toBeDisabled()

  await today.getByRole('link', { name: 'All habits' }).click()
  const walk = main.getByRole('region', { name: 'Walk' })
  await expect(walk.getByText('1 in a row', { exact: true })).toBeVisible()
  await walk.getByRole('button', { name: 'Options for Walk' }).click()
  const editDialog = page.getByRole('dialog', { name: 'Edit habit' })
  await expect(editDialog.getByLabel('Monday')).not.toBeChecked()
  await editDialog.getByLabel('Name').fill('Long walk')
  await editDialog.getByRole('button', { name: 'Save changes' }).click()
  const longWalk = main.getByRole('region', { name: 'Long walk' })
  await expect(longWalk.getByText('1 in a row', { exact: true })).toBeVisible()

  await longWalk.getByRole('button', { name: 'Options for Long walk' }).click()
  await editDialog.getByRole('button', { name: 'Delete' }).click()
  await page.getByRole('dialog', { name: 'Delete Long walk?' }).getByRole('button', { name: 'Delete' }).click()
  await expect(longWalk).toBeHidden()
})

test('Nothing overflows at 320 px, and an account without habits gets a first step', async ({ page }) => {
  await page.setViewportSize({ height: 640, width: 320 })
  const main = await startDemo(page)
  await openPage(page, '/habits')
  await expect(main.getByRole('region', { name: 'Meditate' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await page.evaluate(() => sessionStorage.clear())
  await mockSession(page)
  await openPage(page, '/habits')
  await expect(main.getByRole('heading', { name: 'Start your first habit' })).toBeVisible()
  await openPage(page, '/dashboard')
  await expect(main.getByRole('heading', { name: 'Top priorities' })).toBeVisible()
  await expect(main.getByRole('region', { name: 'Habits' })).toBeHidden()
})
