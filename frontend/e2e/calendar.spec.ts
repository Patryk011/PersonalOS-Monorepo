import { expect, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

const focus = {
  actualSeconds: 9000,
  date: '2027-01-13',
  detail: null,
  durationSeconds: 10_200,
  endTime: '10:50',
  id: 'focus',
  startTime: '08:00',
  status: 'DONE',
  taskId: null,
  title: 'Focus sessions 1–3',
  type: 'FOCUS',
}

const lunch = {
  ...focus,
  actualSeconds: null,
  durationSeconds: 3600,
  endTime: '13:00',
  id: 'lunch',
  startTime: '12:00',
  status: 'PLANNED',
  title: 'Lunch break',
  type: 'BREAK',
}

const electricity = {
  confirmedTransactionId: null,
  dueDate: '2027-01-13',
  id: 'electricity',
  plannedAmount: { amountMinor: 21_000, currency: 'PLN' },
  sourceId: 'bill',
  sourceType: 'EXPENSE',
  status: 'PLANNED',
  title: 'Electricity',
  yearMonth: '2027-01',
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime('2027-01-13T10:18:00Z')
  await mockSession(page)
  await page.route('**/api/v1/calendar?*', (route) => {
    const query = new URL(route.request().url()).searchParams
    const [from, to] = [query.get('from'), query.get('to')]
    const days =
      from === '2027-01-11' && to === '2027-01-17'
        ? [{ date: '2027-01-13', items: [focus, lunch], payments: [electricity] }]
        : []
    return route.fulfill({ json: { days, from, to } })
  })
})

test.afterEach(saveVideo)

test('The calendar shows the week, filters it and moves to the next one', async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 1440 })
  const main = await openPage(page, '/dashboard')
  await page.getByRole('link', { name: 'Calendar' }).click()
  const today = main.getByRole('region', { name: 'Wed 13' })

  await expect(main.getByRole('heading', { name: /11\s?–\s?17 January 2027/ })).toBeVisible()
  const payments = today.getByRole('list', { name: 'Payments' })
  await expect(payments).toContainText('Planned Electricity')
  await main.getByRole('checkbox', { name: 'Payments' }).uncheck()
  await expect(payments).toHaveCount(0)
  await expect(today.getByRole('listitem')).toContainText(['Actual 2 h 30 min', 'Planned 1 h'])
  await main.getByRole('checkbox', { name: 'Tasks' }).uncheck()
  await expect(today.getByRole('listitem')).toContainText(['Focus sessions 1–3'])

  await main.getByRole('link', { name: 'Next week' }).click()
  await expect(main.getByRole('heading', { name: /18\s?–\s?24 January 2027/ })).toBeVisible()
  await expect(main.getByRole('checkbox', { name: 'Tasks' })).not.toBeChecked()
  await main.getByRole('link', { name: 'Wed 20' }).click()
  await expect(page).toHaveURL(/\/planner\?date=2027-01-20$/)
})

test('A phone lists the week from the chosen day', async ({ page }) => {
  await page.setViewportSize({ height: 640, width: 320 })
  const main = await openPage(page, '/planner')
  await page.getByRole('navigation', { name: 'Pages in this module' }).getByRole('link', { name: 'Calendar' }).click()

  await expect(main.getByRole('region', { name: 'Wednesday, 13 January, today' })).toContainText(
    'All dayElectricity, 210.00 PLNPlanned08:00Focus sessions 1–3Actual 2 h 30 min',
  )
  await expect(main.getByRole('region', { name: 'Tuesday, 12 January' })).toHaveCount(0)
  await main.getByRole('link', { name: 'Tue 12' }).click()
  await expect(main.getByRole('region', { name: 'Tuesday, 12 January' })).toContainText('Nothing planned')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('The month adds up each day and opens it in the planner', async ({ page }) => {
  await page.route('**/api/v1/calendar?from=2026-12-28&to=2027-01-31', (route) =>
    route.fulfill({
      json: {
        days: [{ date: '2027-01-13', items: [focus], payments: [electricity] }],
        from: '2026-12-28',
        to: '2027-01-31',
      },
    }),
  )
  const main = await openPage(page, '/calendar')
  await main.getByRole('link', { name: 'Month' }).click()
  const today = main.getByRole('listitem').filter({ has: page.getByRole('link', { name: 'Wednesday 13 January' }) })

  await expect(main.getByRole('heading', { name: 'January 2027' })).toBeVisible()
  await expect(today).toContainText('Focus, Actual 2 h 30 min')
  await expect(today).toContainText('Planned Electricity')
  await main.getByRole('link', { name: 'Next month' }).click()
  await expect(main.getByRole('heading', { name: 'February 2027' })).toBeVisible()
  await main.getByRole('link', { name: 'Previous month' }).click()
  await main.getByRole('link', { name: 'Wednesday 13 January' }).click()
  await expect(page).toHaveURL(/\/planner\?date=2027-01-13$/)
})

test('A calendar that did not load can be loaded again', async ({ page }) => {
  // The first request and its two automatic retries.
  await page.route('**/api/v1/calendar?*', (route) => route.fulfill({ json: {}, status: 503 }), { times: 3 })
  const main = await openPage(page, '/calendar')

  await main.getByRole('button', { name: 'Try again' }).click()
  await expect(main.getByRole('heading', { name: 'Wed 13' })).toBeVisible()
})
