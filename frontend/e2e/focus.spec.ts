import { expect, type Page, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

const running = {
  actualSeconds: 0,
  endedAt: null,
  id: 'session',
  kind: 'WORK',
  note: null,
  pausedAt: null,
  pausedSeconds: 0,
  planItemId: null,
  plannedSeconds: 3000,
  serverTime: '2027-01-13T10:00:00Z',
  sessionDate: '2027-01-13',
  startedAt: '2027-01-13T10:00:00Z',
  status: 'RUNNING',
  taskId: null,
  taskTitle: null,
}

const planItem = {
  actualSeconds: null,
  date: '2027-01-13',
  detail: null,
  durationSeconds: 6000,
  endTime: '14:40',
  id: 'block',
  startTime: '13:00',
  status: 'PLANNED',
  taskId: null,
  title: 'Focus sessions 5–6',
  type: 'FOCUS',
}

const task = {
  createdAt: '2027-01-12T10:00:00Z',
  estimatedSeconds: null,
  id: 'task',
  notes: null,
  priorityDate: null,
  priorityRank: null,
  status: 'OPEN',
  title: 'Finish client proposal',
}

const mockFocus = async (page: Page, first: null | object) => {
  const server = { activeSession: first, todayCompletedSessions: 3 }
  const ended: Array<object> = []
  const totals = {
    todayActualSeconds: 9000,
    todayPlannedSeconds: 18_000,
    weekActualSeconds: 42_000,
    weekFrom: '2027-01-11',
    weekPlannedSeconds: 108_000,
    weekTo: '2027-01-17',
  }
  const now = async () => new Date(await page.evaluate(() => Date.now())).toISOString()

  await page.route('**/api/v1/focus/summary', async (route) => {
    await route.fulfill({
      json: {
        ...server,
        ...totals,
        date: '2027-01-13',
        recentSessions: server.activeSession ? [server.activeSession, ...ended] : ended,
        serverTime: await now(),
        todayPlannedSessions: 6,
      },
    })
  })
  await page.route('**/api/v1/focus/daily-stats?*', (route) =>
    route.fulfill({
      json: [
        { actualSeconds: 6000, completedSessions: 2, date: '2027-01-12', plannedSeconds: 18_000 },
        { actualSeconds: 0, completedSessions: 0, date: '2027-01-13', plannedSeconds: 18_000 },
      ],
    }),
  )
  await page.route('**/api/v1/focus/sessions?*', (route) =>
    route.fulfill({ json: server.activeSession ? [server.activeSession, ...ended] : ended }),
  )
  await page.route('**/api/v1/plan-items?*', (route) => route.fulfill({ json: { items: [planItem], overlaps: [] } }))
  await page.route('**/api/v1/tasks?*', (route) => route.fulfill({ json: [task] }))
  await page.route('**/api/v1/focus/sessions', async (route) => {
    const input = route.request().postDataJSON()
    const taskTitle = input.taskId ? task.title : null
    server.activeSession = { ...running, ...input, startedAt: await now(), taskTitle }
    await route.fulfill({ json: server.activeSession, status: 201 })
  })
  await page.route('**/api/v1/focus/sessions/session', async (route) => {
    const { planItemId = null, taskId = null } = route.request().postDataJSON()
    server.activeSession = { ...server.activeSession, planItemId, taskId, taskTitle: taskId && task.title }
    await route.fulfill({ json: server.activeSession })
  })
  await page.route('**/api/v1/focus/sessions/session/pause', async (route) => {
    server.activeSession = { ...server.activeSession, pausedAt: await now(), status: 'PAUSED' }
    await route.fulfill({ json: server.activeSession })
  })
  await page.route('**/api/v1/focus/sessions/session/cancel', async (route) => {
    const cancelled = { ...running, ...server.activeSession, status: 'CANCELLED' }
    server.activeSession = null
    await route.fulfill({ json: cancelled })
  })
  await page.route('**/api/v1/focus/sessions/session/finish', async (route) => {
    const { actualSeconds = 600 } = route.request().postDataJSON()
    const status = actualSeconds === 3000 ? 'COMPLETED' : 'ENDED_EARLY'
    const finished = { ...running, ...server.activeSession, actualSeconds, endedAt: await now(), status }
    ended.unshift(finished)
    totals.todayActualSeconds += actualSeconds
    server.activeSession = null
    server.todayCompletedSessions += status === 'COMPLETED' ? 1 : 0
    await route.fulfill({ json: finished })
  })
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: '2027-01-13T10:00:00Z' })
  await mockSession(page)
})

test.afterEach(saveVideo)

test('A focus session is started, paused and ended early', async ({ page }) => {
  await mockFocus(page, null)
  await page.setViewportSize({ height: 640, width: 320 })
  const main = await openPage(page, '/dashboard')
  await page.getByRole('link', { name: 'Focus' }).click()

  const today = main.getByRole('region', { name: 'Today’s focus' })
  await expect(today.getByRole('listitem')).toHaveCount(3)
  await expect(today).toContainText('Actual 2 h 30 min')
  await expect(main.getByRole('status')).toHaveText('Session 4 of 6')
  await expect(main).toContainText('Ends at 11:50 if you start now')
  await main.getByRole('button', { name: 'Start focus' }).click()
  await expect(main.getByRole('button', { name: 'End session' })).toBeVisible()
  await page.clock.fastForward('10:00')
  await expect(main.getByRole('time')).toHaveText(/^(40:00|39:5\d)$/)
  await main.getByRole('button', { name: 'Pause' }).click()
  await expect(main.getByRole('status')).toHaveText('Session 4 of 6, paused')
  await expect(main.getByRole('button', { name: 'Resume' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await main.getByRole('button', { name: 'End session' }).click()
  const dialog = page.getByRole('dialog', { name: 'Save this session?' })
  await expect(dialog).toContainText('You focused for 10 min of the planned 50 min.')
  await dialog.getByRole('button', { name: 'Close' }).click()
  await expect(main.getByRole('status')).toHaveText('Session 4 of 6, paused')
  await main.getByRole('button', { name: 'End session' }).click()
  await dialog.getByRole('button', { name: 'Save session' }).click()
  await expect(main.getByRole('status')).toHaveText('Session 4 of 6 ended early')
  await expect(today.getByRole('listitem').first()).toContainText('Ended early11:00–11:10Actual 10 min')
  await expect(today).toContainText('Actual 2 h 40 min')
  await expect(main.getByRole('region', { name: 'Last 12 weeks' })).toContainText('4 h 20 min of focus on 2 of 2 days.')
  await main.getByRole('button', { name: 'Skip break' }).click()
  await expect(main.getByRole('button', { name: 'Start focus' })).toBeVisible()
})

test('A session ended early can be left out of the history', async ({ page }) => {
  await mockFocus(page, running)
  const main = await openPage(page, '/focus/pomodoro')
  await page.clock.fastForward('05:00')
  await main.getByRole('button', { name: 'End session' }).click()
  await page.getByRole('button', { name: 'Don’t save' }).click()

  await expect(main.getByRole('button', { name: 'Start focus' })).toBeVisible()
  await expect(main.getByRole('status')).toHaveText('Session 4 of 6')
  await expect(main.getByRole('region', { name: 'Today’s focus' })).toContainText('Actual 2 h 30 min')
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('A session that runs out while its dialog is open is saved as complete', async ({ page }) => {
  await mockFocus(page, running)
  const main = await openPage(page, '/focus/pomodoro')
  await main.getByRole('button', { name: 'End session' }).click()
  await expect(page.getByRole('dialog', { name: 'Save this session?' })).toBeVisible()
  await page.clock.runFor('50:01')

  await expect(main.getByRole('status')).toHaveText('Session 4 of 6 complete')
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('A session that ran out while the page was closed is saved, then a break starts', async ({ page }) => {
  await mockFocus(page, { ...running, startedAt: '2027-01-13T08:00:00Z' })
  const main = await openPage(page, '/focus/pomodoro')

  await expect(main.getByRole('status')).toHaveText('Session 4 of 6 complete')
  await expect(main).toContainText('Actual 50 min')
  await main.getByRole('button', { name: 'Start break' }).click()
  await expect(main.getByRole('status')).toHaveText('Break, sessions done: 4 of 6')
  await main.getByRole('button', { name: 'Skip break' }).click()
  await expect(main.getByRole('status')).toHaveText('Session 5 of 6')
})

test('The end of a session is announced on other pages', async ({ page }) => {
  await mockFocus(page, null)
  const main = await openPage(page, '/focus/pomodoro')
  await main.getByRole('button', { name: 'Start focus' }).click()
  await expect(main.getByRole('button', { name: 'End session' })).toBeVisible()

  await page.getByRole('link', { name: 'Settings' }).click()
  await expect(page).toHaveURL(/\/settings/)
  await page.clock.runFor('50:00')
  const notice = page.getByRole('alert').filter({ hasText: 'Focus session is complete. Time for a break.' })
  await expect(notice).toBeVisible()

  await notice.getByRole('button', { name: 'Open timer' }).click()
  await expect(main.getByRole('status')).toHaveText('Session 4 of 6 complete')
  await expect(notice).toBeHidden()
})

test('A session that did not start can be started again', async ({ page }) => {
  await mockFocus(page, null)
  await page.route('**/api/v1/focus/sessions', (route) => route.fulfill({ json: {}, status: 503 }), { times: 1 })
  const main = await openPage(page, '/focus/pomodoro')

  await main.getByRole('button', { name: 'Start focus' }).click()
  await main.getByRole('alert').getByRole('button').click()
  await expect(main.getByRole('button', { name: 'Pause' })).toBeVisible()
  await expect(main.getByRole('alert')).toHaveCount(0)
})

test('A session is linked to a chosen task, which is checked off at the end', async ({ page }) => {
  await mockFocus(page, null)
  const changes: Array<unknown> = []
  await page.route('**/api/v1/tasks/task', (route) => {
    changes.push(route.request().postDataJSON())
    return route.fulfill({ json: task })
  })
  const main = await openPage(page, '/focus/pomodoro')
  const linked = main.getByRole('region', { name: 'Task' })
  await expect(linked).toContainText('Focus sessions 5–6')

  await linked.getByRole('button', { name: 'Change' }).click()
  const dialog = page.getByRole('dialog', { name: 'What will you focus on?' })
  await expect(dialog.getByLabel('Plan item or task')).toHaveValue('block')
  await dialog.getByLabel('Plan item or task').selectOption('Finish client proposal')
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(linked).toContainText('Finish client proposal')

  const started = page.waitForRequest((request) => request.method() === 'POST')
  await main.getByRole('button', { name: 'Start focus' }).click()
  expect((await started).postDataJSON()).toEqual({ kind: 'WORK', taskId: 'task' })

  await linked.getByRole('button', { name: 'Change' }).click()
  await expect(dialog.getByLabel('Plan item or task')).toHaveValue('task')
  await dialog.getByLabel('Plan item or task').selectOption('13:00 Focus sessions 5–6')
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(linked).toContainText('Focus sessions 5–6')
  await linked.getByRole('button', { name: 'Change' }).click()
  await dialog.getByLabel('Plan item or task').selectOption('Finish client proposal')
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(linked).toContainText('Finish client proposal')

  await main.getByRole('button', { name: 'End session' }).click()
  await page.getByRole('button', { name: 'Save session' }).click()
  await linked.getByRole('checkbox', { name: 'Finish client proposal' }).check()
  await expect(linked).toContainText('Done')
  expect(changes).toEqual([{ status: 'DONE' }])
})

test('Past sessions are listed by day and by week', async ({ page }) => {
  await page.setViewportSize({ height: 800, width: 320 })
  await mockFocus(page, { ...running, planItemId: 'block' })
  await page.route('**/api/v1/calendar?*', (route) =>
    route.fulfill({ json: { days: [{ date: '2027-01-13', items: [planItem], payments: [] }] } }),
  )
  const main = await openPage(page, '/focus/pomodoro')
  await page.getByRole('link', { name: 'Focus Sessions' }).click()

  await expect(main.getByText('1 session, 0 completed. Choose a session to edit it.')).toBeVisible()
  const today = main.getByRole('region', { name: 'Wednesday, 13 January, today' })
  await expect(today.getByRole('listitem')).toHaveText(/11:00Focus sessions 5–6Planned 50 min.*Running/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await page.route('**/api/v1/focus/sessions?*', (route) => route.fulfill({ json: [] }))
  await main.getByRole('link', { name: 'Previous week' }).click()
  await expect(main.getByRole('heading', { name: '4 – 10 January 2027' })).toBeVisible()
  await expect(main.getByText('No focus sessions in this week.')).toBeVisible()
})

test('A past session is added, edited and deleted', async ({ page }) => {
  await page.setViewportSize({ height: 800, width: 320 })
  await mockFocus(page, null)
  const day = { completedSessions: 1, date: '2027-01-13', plannedSeconds: 18_000 }
  const server: { session?: typeof running } = {}
  const sent: Array<unknown> = []
  await page.route('**/api/v1/calendar?*', (route) =>
    route.fulfill({ json: { days: [{ date: '2027-01-13', items: [planItem], payments: [] }] } }),
  )
  await page.route('**/api/v1/focus/daily-stats?*', (route) =>
    route.fulfill({ json: [{ ...day, actualSeconds: server.session?.actualSeconds ?? 0 }] }),
  )
  await page.route('**/api/v1/focus/sessions?*', (route) =>
    route.fulfill({ json: server.session ? [server.session] : [] }),
  )
  await page.route('**/api/v1/focus/sessions/manual', (route) => {
    const { actualSeconds, note } = route.request().postDataJSON()
    const times = { endedAt: '2027-01-13T08:50:00Z', startedAt: '2027-01-13T08:00:00Z' }
    server.session = { ...running, ...times, actualSeconds, note, status: 'COMPLETED' } as unknown as typeof running
    sent.push(route.request().postDataJSON())
    return route.fulfill({ json: server.session, status: 201 })
  })
  await page.route('**/api/v1/focus/sessions/session', (route) => {
    sent.push(route.request().method() === 'PATCH' ? route.request().postDataJSON() : 'deleted')
    server.session = route.request().method() === 'PATCH' ? server.session : undefined
    return route.fulfill({ json: server.session ?? null })
  })
  const main = await openPage(page, '/focus/sessions')

  await main.getByRole('button', { name: 'Add past session' }).click()
  const adding = page.getByRole('dialog', { name: 'Add past session' })
  await adding.getByLabel('Start').fill('10:30')
  await adding.getByRole('button', { name: 'Add session' }).click()
  await expect(adding.getByLabel('Start')).toHaveAccessibleDescription('The session has to end before now')
  await adding.getByLabel('Start').fill('09:00')
  await adding.getByLabel('Task').selectOption('Finish client proposal')
  await adding.getByRole('button', { name: 'Add session' }).click()
  await expect(main.getByRole('listitem')).toHaveText(/09:00No taskPlanned 50 min.*Completed/)

  await main.getByRole('button', { name: 'Edit 09:00 No task' }).click()
  const editing = page.getByRole('dialog', { name: 'Edit session' })
  await editing.getByLabel('Task').selectOption('13:00 Focus sessions 5–6')
  await editing.getByRole('button', { name: 'Save changes' }).click()
  await expect(editing).toBeHidden()

  await main.getByRole('button', { name: 'Edit 09:00 No task' }).click()
  await editing.getByRole('button', { name: 'Delete session' }).click()
  await page.getByRole('dialog', { name: 'Delete this session?' }).getByRole('button', { name: 'Delete' }).click()
  await expect(main.getByText('No focus sessions in this week.')).toBeVisible()
  expect(sent).toEqual([
    { actualSeconds: 3000, date: '2027-01-13', plannedSeconds: 3000, startTime: '09:00', taskId: 'task' },
    { clearPlanItem: false, clearTask: true, planItemId: 'block' },
    'deleted',
  ])
})

test('The dashboard shows what is left today, the week and recent sessions', async ({ page }) => {
  await page.clock.setFixedTime('2027-01-13T10:00:00Z')
  await page.setViewportSize({ height: 800, width: 320 })
  await mockFocus(page, { ...running, planItemId: 'block', startedAt: '2027-01-13T09:42:00Z' })
  const main = await openPage(page, '/focus/pomodoro')
  await page.getByRole('link', { name: 'Dashboard' }).click()

  await expect(main.getByRole('region', { name: 'Left for today' })).toContainText('2 h 12 min')
  await expect(main.getByRole('region', { name: 'This week' })).toContainText('11 h 58 min of 30 h planned, 40%.')
  const recent = main.getByRole('region', { name: 'Recent sessions' })
  await expect(recent.getByRole('listitem')).toHaveText('10:42Focus sessions 5–6Actual 18 min, running')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await recent.getByRole('link', { name: 'All sessions' }).click()
  await expect(page).toHaveURL('/focus/sessions')
})

test('A new account is led from the dashboard to its first session', async ({ page }) => {
  await mockFocus(page, null)
  await page.route('**/api/v1/focus/daily-stats?*', (route) => route.fulfill({ json: [] }))
  const main = await openPage(page, '/focus')
  await main.getByRole('link', { name: 'Start focus' }).click()
  await expect(main.getByRole('button', { name: 'Start focus' })).toBeVisible()
})

test('Statistics show the last year, any of its days, the weekly trend and the best hours', async ({ page }) => {
  await page.setViewportSize({ height: 800, width: 320 })
  await mockFocus(page, null)
  await page.route('**/api/v1/focus/daily-stats?*', async (route) => {
    const from = Date.parse(new URL(route.request().url()).searchParams.get('from') ?? '')
    const days = Array.from({ length: 371 }, (_, index) => ({
      actualSeconds: index < 366 ? 3600 : 0,
      completedSessions: 1,
      date: new Date(from + index * 86_400_000).toISOString().slice(0, 10),
      plannedSeconds: 18_000,
    }))
    await route.fulfill({ json: days })
  })
  await page.route('**/api/v1/focus/hourly-stats?*', (route) =>
    route.fulfill({
      json: Array.from({ length: 24 }, (_, hour) => ({ actualSeconds: hour === 9 ? 3600 : 0, hour })),
    }),
  )
  const main = await openPage(page, '/focus/statistics')

  await expect(page.getByRole('link', { name: 'Statistics' })).toBeInViewport({ ratio: 1 })
  const year = main.getByRole('region', { name: 'Last 12 months' })
  await expect(year).toContainText('366 h of focus on 366 days since 12 January 2026.')
  await expect(year.getByRole('status')).toHaveText('Wednesday, 13 January, todayActual 0 minPlanned 5 h')
  await year.getByRole('button', { name: 'Previous day' }).click()
  await expect(year.getByRole('status')).toHaveText('Tuesday, 12 JanuaryActual 1 hPlanned 5 h')
  await expect(main.getByRole('region', { name: 'Weekly trend' }).getByRole('listitem')).toHaveCount(8)
  await expect(main.getByRole('region', { name: 'Best time of day' })).toContainText('from 09:00 to 10:00')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})
