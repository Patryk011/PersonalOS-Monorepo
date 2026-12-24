import { expect, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

const planItem = { actualSeconds: null, date: '2027-01-13', detail: null, status: 'PLANNED', taskId: null }

const lunch = {
  ...planItem,
  durationSeconds: 3600,
  endTime: '13:00',
  id: 'lunch',
  startTime: '12:00',
  title: 'Lunch break',
  type: 'BREAK',
}

const call = {
  ...planItem,
  durationSeconds: 2700,
  endTime: '13:15',
  id: 'call',
  startTime: '12:30',
  title: 'Call the accountant',
  type: 'TASK',
}

const overlappingDay = {
  date: '2027-01-13',
  items: [lunch, call],
  overlaps: [{ firstItemId: 'lunch', overlapSeconds: 1800, secondItemId: 'call' }],
}

const task = {
  createdAt: '2027-01-12T10:00:00Z',
  estimatedSeconds: 1200,
  id: 'landlord',
  notes: null,
  priorityDate: null,
  priorityRank: null,
  status: 'OPEN',
  title: 'Reply to the landlord',
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime('2027-01-13T10:18:00Z')
  await mockSession(page)
  await page.route('**/api/v1/tasks?unscheduledOnly=true', (route) => route.fulfill({ json: [task] }))
  await page.route('**/api/v1/plan-items?date=*', (route) => {
    const date = new URL(route.request().url()).searchParams.get('date')
    return route.fulfill({ json: date === '2027-01-13' ? overlappingDay : { date, items: [], overlaps: [] } })
  })
})

test.afterEach(saveVideo)

test('The planner shows the day, what overlaps and which tasks wait for a time', async ({ page }) => {
  const main = await openPage(page, '/dashboard')
  await page.getByRole('link', { name: 'Planner' }).click()
  const plan = main.getByRole('region', { name: 'Day plan' })

  await expect(plan.getByRole('listitem')).toContainText(['12:00–13:00, Planned 1 h', '12:30–13:15, Planned 45 min'])
  await expect(plan).toContainText('Now 11:18')
  await expect(main.getByRole('status')).toHaveText(
    'Call the accountant overlaps Lunch break by 30 min. You can keep both or move one.',
  )
  await expect(main.getByRole('region', { name: 'Unscheduled tasks' })).toContainText('Reply to the landlord20 min')

  await page.setViewportSize({ height: 640, width: 320 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('Another day opens from the planner and survives a reload', async ({ page }) => {
  const main = await openPage(page, '/planner')
  await main.getByRole('link', { name: 'Next day' }).click()

  await expect(main.getByRole('heading', { name: 'Plan this day' })).toBeVisible()
  await expect(page.getByRole('banner')).toContainText('Thursday, 14 January')
  await page.reload()
  await expect(page.getByRole('banner')).toContainText('Thursday, 14 January')

  await main.getByRole('link', { name: 'Today' }).click()
  await expect(main.getByRole('region', { name: 'Day plan' })).toContainText('Lunch break')
})
