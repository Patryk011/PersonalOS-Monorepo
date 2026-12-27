import { expect, type Page, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

const morning = {
  actualSeconds: 1200,
  endedAt: '2027-01-13T06:20:00Z',
  id: 'morning',
  note: 'Slept well.',
  pausedAt: null as null | string,
  pausedSeconds: 0,
  planItemId: null,
  plannedSeconds: 1200,
  sessionDate: '2027-01-13',
  startedAt: '2027-01-13T06:00:00Z',
  status: 'COMPLETED',
  timeOfDay: 'MORNING',
}

const evening = {
  actualSeconds: null,
  date: '2027-01-13',
  detail: null,
  durationSeconds: 1500,
  endTime: '21:55',
  id: 'plan',
  startTime: '21:30',
  status: 'PLANNED',
  taskId: null,
  title: 'Evening meditation',
  type: 'MEDITATION',
}

const toDays = (range: URLSearchParams) => {
  const from = Date.parse(range.get('from') ?? '')
  const count = (Date.parse(range.get('to') ?? '') - from) / 86_400_000 + 1
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(from + index * 86_400_000).toISOString().slice(0, 10)
    return { date, items: date < '2027-01-13' ? [] : [{ ...evening, date, id: date === '2027-01-13' ? 'plan' : date }] }
  })
}

const mockMeditation = async (page: Page) => {
  const server = { active: null as null | typeof morning, sessions: [morning], started: {} }
  const now = async () => new Date(await page.evaluate(() => Date.now())).toISOString()

  await page.route('**/api/v1/meditation/summary', async (route) =>
    route.fulfill({
      json: {
        activeSession: server.active,
        allTimeSeconds: 512_400,
        allTimeSessions: 427,
        date: '2027-01-13',
        serverTime: await now(),
        today: { actualSeconds: 1200, plannedSeconds: 1500 },
        weekActualSeconds: 1200,
        weekCompletedSessions: 1,
        weekFrom: '2027-01-11',
        weekTo: '2027-01-17',
      },
    }),
  )
  await page.route('**/api/v1/calendar?*', (route) =>
    route.fulfill({ json: { days: toDays(new URL(route.request().url()).searchParams) } }),
  )
  await page.route('**/api/v1/meditation/sessions?*', (route) =>
    route.fulfill({ json: server.active ? [server.active, ...server.sessions] : server.sessions }),
  )
  await page.route('**/api/v1/meditation/sessions', async (route) => {
    server.started = route.request().postDataJSON()
    server.active = {
      ...morning,
      ...server.started,
      actualSeconds: 0,
      id: 'session',
      startedAt: await now(),
      status: 'RUNNING',
    }
    await route.fulfill({ json: server.active, status: 201 })
  })
  await page.route('**/api/v1/meditation/sessions/session/pause', async (route) => {
    server.active = server.active && { ...server.active, pausedAt: await now(), status: 'PAUSED' }
    await route.fulfill({ json: server.active })
  })
  await page.route('**/api/v1/meditation/sessions/session/resume', async (route) => {
    server.active = server.active && { ...server.active, pausedAt: null, status: 'RUNNING' }
    await route.fulfill({ json: server.active })
  })
  await page.route('**/api/v1/meditation/sessions/session/cancel', async (route) => {
    server.active = null
    await route.fulfill({ json: {} })
  })
  await page.route('**/api/v1/meditation/sessions/session/finish', async (route) => {
    const { actualSeconds = 600 } = route.request().postDataJSON()
    const finished = { ...morning, ...server.active, actualSeconds, endedAt: await now(), status: 'COMPLETED' }
    server.sessions = [finished, ...server.sessions]
    server.active = null
    await route.fulfill({ json: finished })
  })
  await page.route('**/api/v1/meditation/sessions/session', async (route) => {
    const { note } = route.request().postDataJSON()
    server.sessions = server.sessions.map((session) => (session.id === 'session' ? { ...session, note } : session))
    await route.fulfill({ json: server.sessions[0] })
  })
  return server
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: '2027-01-13T10:00:00Z' })
  await mockSession(page)
})

test.afterEach(saveVideo)

test('A planned session runs without the rest of the app and is saved with a note', async ({ page }) => {
  await page.setViewportSize({ height: 640, width: 320 })
  const server = await mockMeditation(page)
  const main = await openPage(page, '/more')
  await main.getByRole('link', { name: 'Meditation' }).click()

  await expect(main.getByRole('region', { name: 'Morning' })).toContainText('Done at 07:00, 20 min')
  await expect(main.getByRole('region', { name: 'Evening' })).toContainText('Planned at 21:30, 25 min')
  await expect(main.getByRole('row', { name: 'Morning' })).toContainText('Done')
  await expect(main.getByRole('row', { name: 'Evening' }).getByText('Planned', { exact: true })).toHaveCount(5)
  await expect(main).toContainText('142 h 20 min in total, over 427 sessions.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await main.getByRole('link', { name: 'Start evening session' }).click()

  await expect(main.getByRole('radio', { name: 'Evening' })).toBeChecked()
  await expect(main.getByRole('status')).toHaveText('Planned at 21:30')
  await expect(main.getByRole('time')).toHaveText('25:00')
  await main.getByRole('button', { name: 'Start session' }).click()

  await expect(page.getByRole('heading', { name: 'Evening session' })).toBeAttached()
  await expect(page.getByRole('navigation')).toHaveCount(0)
  await expect(page.getByRole('banner')).toBeHidden()
  expect(server.started).toEqual({ planItemId: 'plan', plannedSeconds: 1500, timeOfDay: 'EVENING' })
  await page.clock.fastForward('10:00')
  await expect(main.getByRole('time')).toHaveText(/^(15:00|14:5\d)$/)
  await main.getByRole('button', { name: 'Pause' }).click()
  await expect(main.getByRole('status')).toHaveText('Paused. Paused time is not counted.')
  await main.getByRole('button', { name: 'Resume' }).click()
  await expect(main.getByRole('button', { name: 'Pause' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await page.clock.fastForward('20:00')
  await expect(main.getByRole('heading', { name: 'Evening session saved' })).toBeVisible()
  await expect(main).toContainText('That makes 45 min today.')
  await main.getByLabel('Note, optional').fill('Quiet.')
  await main.getByRole('button', { name: 'Save note' }).click()
  await expect(main.getByRole('heading', { name: 'Evening session saved' })).toBeHidden()
  expect(server.sessions[0]?.note).toBe('Quiet.')
})

const countNotes = (page: Page) => page.evaluate(() => (globalThis as { notes?: number }).notes ?? 0)

const sitThrough = async (page: Page) => {
  const main = await openPage(page, '/meditation/session')
  await main.getByRole('button', { name: 'Start session' }).click()
  await expect(main.getByRole('button', { name: 'Pause' })).toBeVisible()
  expect(await countNotes(page)).toBe(0)
  await page.clock.runFor('25:00')
  await expect(main.getByRole('button', { name: 'Save note' })).toBeVisible()
}

test('A gong sounds at the end of a session unless it is switched off', async ({ page }) => {
  await page.addInitScript(() => {
    const counter = globalThis as { notes?: number }
    const { start } = OscillatorNode.prototype
    OscillatorNode.prototype.start = function (...when) {
      counter.notes = (counter.notes ?? 0) + 1
      start.apply(this, when)
    }
  })
  await mockMeditation(page)

  await sitThrough(page)
  await expect.poll(() => countNotes(page)).toBeGreaterThan(0)

  const settings = await openPage(page, '/settings/notifications')
  await settings.getByRole('switch', { name: 'Meditation ends' }).click()
  await sitThrough(page)
  expect(await countNotes(page)).toBe(0)
})

test('A session ended in the first minute is not saved', async ({ page }) => {
  const server = await mockMeditation(page)
  const main = await openPage(page, '/meditation/session')

  await main.getByText('Morning').click()
  await expect(main.getByRole('status')).toHaveText('Done at 07:00')
  await expect(main.getByRole('time')).toHaveText('20:00')
  await main.getByRole('button', { name: 'Start session' }).click()
  await main.getByRole('button', { name: 'End' }).click()
  await expect(main.getByRole('button', { name: 'Start session' })).toBeVisible()
  expect(server.sessions).toHaveLength(1)
})

test('A new account is led from the dashboard to its first meditation', async ({ page }) => {
  await mockMeditation(page)
  await page.route('**/api/v1/meditation/summary', (route) =>
    route.fulfill({
      json: {
        activeSession: null,
        allTimeSeconds: 0,
        allTimeSessions: 0,
        date: '2027-01-13',
        serverTime: '2027-01-13T10:00:00Z',
        weekFrom: '2027-01-11',
        weekTo: '2027-01-17',
      },
    }),
  )
  await page.route('**/api/v1/calendar?*', (route) =>
    route.fulfill({ json: { days: [{ date: '2027-01-13', items: [] }] } }),
  )
  await page.route('**/api/v1/meditation/sessions?*', (route) => route.fulfill({ json: [] }))
  const main = await openPage(page, '/meditation')

  await expect(main.getByRole('heading', { name: 'Sit for 20 minutes' })).toBeVisible()
  await expect(main.getByRole('link', { name: 'Set times' })).toHaveAttribute('href', '/planner')
  await main.getByRole('link', { name: 'Start session' }).click()
  await expect(main.getByRole('status')).toHaveText('Not planned today')
})

test('Past sessions are listed by day and shown by month', async ({ page }) => {
  await page.setViewportSize({ height: 640, width: 320 })
  await mockMeditation(page)
  const main = await openPage(page, '/meditation')
  await page.getByRole('link', { name: 'History' }).click()

  const today = main.getByRole('region', { name: 'Wednesday, 13 January, today' })
  await expect(today.getByRole('listitem')).toHaveCount(2)
  await expect(today).toContainText('Morning, 07:00')
  await expect(today).toContainText('Slept well.')
  await expect(today).toContainText('Evening, 21:30')
  await main.getByRole('link', { name: 'Month' }).click()
  await expect(main.getByRole('heading', { name: 'January 2027' })).toBeVisible()
  await expect(main).toContainText('1 session so far, 20 min')
  await expect(main.getByText('Morning, done')).toBeAttached()
  await expect(main.getByText('Evening, planned')).toHaveCount(19)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await main.getByRole('link', { name: 'Previous month' }).click()
  await expect(main.getByRole('heading', { name: 'December 2026' })).toBeVisible()
  await main.getByRole('link', { name: 'List' }).click()
  await expect(today).toBeVisible()
})
