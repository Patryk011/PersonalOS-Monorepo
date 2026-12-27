import { expect, test } from '@playwright/test'

import { emptyDashboard, mockSession, openPage, saveVideo, settings } from './helpers'

test.beforeEach(({ page }) => mockSession(page))

test.afterEach(saveVideo)

test('A new user sees one first step and what will show up later', async ({ page }) => {
  const main = await openPage(page, '/dashboard')

  await expect(main.getByRole('heading', { name: 'Plan your first day' })).toBeVisible()
  await expect(main.getByRole('region', { name: 'Today’s timeline' })).toContainText('Nothing planned yet')
  await expect(main.getByRole('region', { name: 'Top priorities' })).toBeVisible()
  await expect(main.getByRole('region', { name: 'Today so far' })).toContainText('Next payment')
})

const planItem = { actualSeconds: null, detail: null, status: 'PLANNED', type: 'EVENT' }

const fullDay = {
  ...emptyDashboard,
  emptyState: false,
  focus: { actualSeconds: 10_080, completedSessions: 3, plannedSeconds: 18_000, plannedSessions: 6 },
  priorities: [
    { id: 'priority-1', status: 'OPEN', title: 'Book dentist appointment' },
    { id: 'priority-2', status: 'DONE', title: 'Review January budget' },
  ],
  timeline: [
    {
      ...planItem,
      actualSeconds: 1200,
      endTime: '07:20',
      id: '1',
      plannedSeconds: 1200,
      startTime: '07:00',
      status: 'DONE',
      title: 'Morning meditation',
      type: 'MEDITATION',
    },
    {
      ...planItem,
      detail: 'Finish client proposal',
      endTime: '11:50',
      id: '2',
      plannedSeconds: 3000,
      startTime: '11:00',
      title: 'Focus session 4',
      type: 'FOCUS',
    },
    {
      ...planItem,
      endTime: '13:00',
      id: '3',
      plannedSeconds: 3600,
      startTime: '12:00',
      title: 'Lunch break',
      type: 'BREAK',
    },
  ],
}

test('A planned day shows what is done, what runs now and what comes next', async ({ page }) => {
  await page.clock.setFixedTime('2027-01-13T10:18:00Z')
  await page.route('**/api/v1/dashboard', (route) => route.fulfill({ json: fullDay }))
  const main = await openPage(page, '/dashboard')
  const items = main.getByRole('region', { name: 'Today’s timeline' }).getByRole('listitem')

  await expect(main.getByRole('heading', { name: 'Plan your first day' })).toBeHidden()
  await expect(items).toContainText(['Actual 20 min', 'Now 11:18', 'Planned 1 h'])
  await expect(main.getByRole('region', { name: 'Today so far' })).toContainText('Actual 2 h 48 min')

  await page.setViewportSize({ height: 640, width: 320 })
  await expect(items.filter({ hasText: 'Morning meditation' })).toBeHidden()
  await main.getByRole('button', { name: 'Show 1 earlier item' }).click()
  await expect(items.filter({ hasText: 'Morning meditation' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('A priority is checked off, and goes back when it was not saved', async ({ page }) => {
  await page.route('**/api/v1/dashboard', (route) => route.fulfill({ json: fullDay }))
  await page.route('**/api/v1/tasks/priority-1', (route) => route.abort())
  const main = await openPage(page, '/dashboard')
  const priority = main.getByRole('checkbox', { name: 'Book dentist appointment' })

  await priority.click()
  await expect(main.getByRole('alert')).toContainText('Your change was not saved.')
  await expect(priority).not.toBeChecked()

  await page.route('**/api/v1/tasks/priority-1', (route) => route.fulfill({ json: {} }))
  const request = page.waitForRequest((sent) => sent.method() === 'PATCH')
  await main.getByRole('button', { name: 'Try again' }).click()
  expect((await request).postDataJSON()).toEqual({ status: 'DONE' })
  await expect(priority).toBeChecked()
})

test('The date follows the time zone from Settings', async ({ page }) => {
  await page.clock.setFixedTime('2027-01-13T02:00:00Z')
  await page.route('**/api/v1/me/settings', (route) =>
    route.fulfill({ json: { ...settings, timezone: 'America/New_York' } }),
  )
  await openPage(page, '/dashboard')

  await expect(page.getByText('Tuesday, 12 January 2027')).toBeVisible()
})

test('The next payment is confirmed on the Dashboard', async ({ page }) => {
  const payments = ['Electricity', 'Phone'].map((title, index) => ({
    amount: { amountMinor: 21_000, currency: 'PLN' },
    daysUntilDue: 2 + index,
    dueDate: `2027-01-${15 + index}`,
    id: title,
    status: 'PLANNED',
    title,
  }))
  await page.route('**/api/v1/dashboard', (route) =>
    route.fulfill({ json: { ...fullDay, nextPayment: payments[0] ?? null } }),
  )
  await page.route('**/api/v1/finance/planned-payments/Electricity/confirm', async (route) => {
    expect(route.request().postDataJSON()).toMatchObject({ actualAmountMinor: 19_640, paidDate: '2027-01-13' })
    payments.shift()
    await route.fulfill({ json: {} })
  })
  const main = await openPage(page, '/dashboard')
  const summary = main.getByRole('region', { name: 'Today so far' })

  await summary.getByRole('button', { name: 'Confirm Electricity' }).click()
  await page.getByLabel('Actual amount, PLN').fill('196.40')
  await page.getByRole('button', { name: 'Confirm payment' }).click()

  await expect(summary).toContainText('Phone, 210.00 PLN')
  await expect(page.getByRole('dialog')).toBeHidden()
})
