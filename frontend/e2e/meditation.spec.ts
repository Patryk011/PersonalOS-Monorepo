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
        weekFrom: '2027-01-11',
        weekTo: '2027-01-17',
      },
    }),
  )
  await page.route('**/api/v1/calendar?*', (route) =>
    route.fulfill({ json: { days: [{ date: '2027-01-13', items: [evening] }] } }),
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
