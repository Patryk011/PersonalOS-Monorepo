import { expect, type Page, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

const toSets = (exerciseName: string, count: number, reps: number, weightKg: null | number) =>
  Array.from({ length: count }, (_, index) => ({
    bodyweight: weightKg === null,
    completed: true,
    exerciseId: exerciseName,
    exerciseName,
    id: `${exerciseName}-${index}`,
    lastReps: null,
    lastWeightKg: null,
    reps,
    setNumber: index + 1,
    weightKg,
  }))

const upperBody = {
  date: '2027-01-06',
  distanceMeters: null as null | number,
  durationSeconds: 3660,
  endedAt: '2027-01-06T17:31:00Z',
  exerciseCount: 2,
  id: 'upper',
  kind: 'STRENGTH',
  note: 'shoulder felt fine, try 70 kg next time.' as null | string,
  planItemId: null,
  sets: [...toSets('Bench press', 4, 6, 67.5), ...toSets('Pull-ups', 3, 8, null)],
  startedAt: '2027-01-06T16:30:00Z',
  status: 'COMPLETED',
  title: 'Upper body',
  totalVolumeKg: 1620,
}

const run = {
  ...upperBody,
  date: '2027-01-11',
  distanceMeters: 5000,
  durationSeconds: 1720,
  endedAt: '2027-01-11T09:28:40Z',
  exerciseCount: 0,
  id: 'run',
  kind: 'OTHER',
  note: null,
  sets: [],
  startedAt: '2027-01-11T09:00:00Z',
  title: '5 km run',
  totalVolumeKg: 0,
}

interface IPlanDay {
  dayOfWeek: number
  exercises?: ReadonlyArray<{ exerciseName: string; reps: number; sets: number; weightKg: null | number }>
  kind: string
  plannedTime: string
  recoveryDay: boolean
  workoutTitle: string
}

const weeklyPlan: ReadonlyArray<IPlanDay> = [
  { dayOfWeek: 3, kind: 'STRENGTH', plannedTime: '17:30', recoveryDay: false, workoutTitle: 'Upper body' },
  { dayOfWeek: 7, kind: 'OTHER', plannedTime: '10:00', recoveryDay: false, workoutTitle: '5 km run' },
]

const planItem = {
  actualSeconds: null,
  date: '2027-01-13',
  detail: null,
  durationSeconds: 3600,
  endTime: '18:30',
  id: 'plan',
  startTime: '17:30',
  status: 'PLANNED',
  taskId: null,
  title: 'Upper body',
  type: 'WORKOUT',
}

const noMove = { fromDate: '', plannedTime: '', toDate: '' }

const findPlanned = (date: string, { move, plan }: { move: typeof noMove; plan: typeof weeklyPlan }) => {
  const day = date === move.toDate ? move.fromDate : date
  const planned = plan.find(({ dayOfWeek }) => dayOfWeek === (new Date(day).getUTCDay() || 7))
  if (date === move.fromDate && date !== move.toDate) {
    return undefined
  }
  return planned && date === move.toDate ? { ...planned, plannedTime: move.plannedTime } : planned
}

const toWeek = (
  dates: ReadonlyArray<string>,
  {
    move,
    plan,
    workouts,
  }: {
    move: typeof noMove
    plan: typeof weeklyPlan
    workouts: ReadonlyArray<Pick<typeof run, 'date' | 'id' | 'status' | 'title'>>
  },
  deloadWeek: boolean,
) => ({
  deloadWeek,
  weekFrom: dates[0],
  weekLoadPercent: deloadWeek ? 60 : 100,
  weekSchedule: dates.map((date) => {
    const done = workouts.find((workout) => workout.date === date && workout.status === 'COMPLETED')
    const planned = findPlanned(date, { move, plan })
    const workoutTitle = done?.title ?? planned?.workoutTitle ?? null
    return {
      date,
      plannedExercises: planned?.exercises ?? [],
      summary: {
        completedWorkoutId: done?.id ?? null,
        plannedTime: planned?.plannedTime ?? null,
        recoveryDay: !workoutTitle,
        status: done ? 'DONE' : workoutTitle && 'PLANNED',
        workoutTitle,
      },
    }
  }),
  weekTo: dates[6],
})

const toPoint = (date: string, maxWeightKg: number, reps: number) => ({
  date,
  maxWeightKg,
  repsAtMaxWeight: reps,
  totalReps: reps * 4,
  totalSets: 4,
  totalVolumeKg: maxWeightKg * reps * 4,
  workoutId: date,
})

const mockFitness = async (page: Page) => {
  const server = { deloadWeek: '', move: noMove, plan: weeklyPlan, sent: {}, workouts: [run, upperBody] }

  await page.route('**/api/v1/fitness/workouts?*', (route) => route.fulfill({ json: server.workouts }))
  await page.route('**/api/v1/fitness/workouts/*', async (route) => {
    const id = route.request().url().split('/').at(-1)
    if (route.request().method() === 'DELETE') {
      server.workouts = server.workouts.filter((workout) => workout.id !== id)
      await route.fulfill({ status: 204 })
      return
    }
    server.sent = route.request().postDataJSON()
    server.workouts = server.workouts.map((workout) => (workout.id === id ? { ...workout, ...server.sent } : workout))
    await route.fulfill({ json: server.workouts.find((workout) => workout.id === id) })
  })
  await page.route('**/api/v1/fitness/weekly-plan', (route) => {
    server.plan = route.request().postDataJSON()?.days ?? server.plan
    return route.fulfill({ json: server.plan })
  })
  await page.route('**/api/v1/fitness/schedule/move', (route) => {
    const move = route.request().postDataJSON()
    if (move.toDate === '2027-01-17') {
      const problem = { code: 'TARGET_DATE_HAS_WORKOUT', detail: 'Target date already has a planned or logged workout' }
      return route.fulfill({ json: problem, status: 409 })
    }
    server.move = move
    return route.fulfill({ json: {} })
  })
  await page.route('**/api/v1/fitness/deload-weeks', (route) => {
    server.deloadWeek = route.request().postDataJSON().weekStartDate
    return route.fulfill({ status: 204 })
  })
  await page.route('**/api/v1/fitness/deload-weeks/*', (route) => {
    server.deloadWeek = ''
    return route.fulfill({ status: 204 })
  })
  await page.route('**/api/v1/fitness/summary?*', (route) => {
    const day = new Date(new URL(route.request().url()).searchParams.get('date') ?? '')
    const monday = Date.parse(day.toISOString()) - ((day.getUTCDay() + 6) % 7) * 86_400_000
    const dates = Array.from({ length: 7 }, (_, index) =>
      new Date(monday + index * 86_400_000).toISOString().slice(0, 10),
    )
    const deloadWeek = dates[0] === server.deloadWeek
    const activeWorkoutId = server.workouts.find(({ status }) => status === 'IN_PROGRESS')?.id ?? null
    const recentWorkouts = server.workouts.filter(({ status }) => status === 'COMPLETED')
    return route.fulfill({ json: { ...toWeek(dates, server, deloadWeek), activeWorkoutId, recentWorkouts } })
  })
  await page.route('**/api/v1/calendar?*', (route) =>
    route.fulfill({ json: { days: [{ date: '2027-01-13', items: [planItem] }] } }),
  )
  await page.route('**/api/v1/fitness/exercises', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({
          json: { ...route.request().postDataJSON(), id: route.request().postDataJSON().name },
          status: 201,
        })
      : route.fulfill({
          json: [
            { bodyweight: false, id: 'Bench press', name: 'Bench press' },
            { bodyweight: true, id: 'Pull-ups', name: 'Pull-ups' },
          ],
        }),
  )
  await page.route('**/api/v1/fitness/exercises/*/progress?*', (route) =>
    route.fulfill({
      json: {
        plannedToday: route.request().url().includes('Bench')
          ? { date: '2027-01-13', reps: 6, totalReps: 24, totalSets: 4, totalVolumeKg: 1680, weightKg: 70 }
          : null,
        points: route.request().url().includes('Bench')
          ? [toPoint('2026-11-18', 60, 6), toPoint('2026-12-02', 62.5, 5), toPoint('2027-01-06', 67.5, 6)]
          : [],
      },
    }),
  )
  await page.route('**/api/v1/fitness/exercises/*/last-sets', (route) => route.fulfill({ json: [] }))
  await page.route('**/api/v1/fitness/workouts', async (route) => {
    server.sent = route.request().postDataJSON()
    const { completed, kind, repeatLastByTitle, sets = [], title } = route.request().postDataJSON()
    const created = {
      ...upperBody,
      date: '2027-01-13',
      durationSeconds: 0,
      endedAt: completed ? '2027-01-13T10:00:00Z' : (null as null | string),
      id: 'new',
      kind,
      note: null,
      sets: repeatLastByTitle
        ? upperBody.sets.map((set) => ({ ...set, completed: false, lastReps: set.reps }))
        : sets.map((set: object, index: number) => ({
            ...set,
            id: `planned ${index}`,
            lastReps: null,
            lastWeightKg: null,
          })),
      startedAt: '2027-01-13T10:00:00Z',
      status: completed ? 'COMPLETED' : 'IN_PROGRESS',
      title,
      ...(completed && server.sent),
    }
    server.workouts = [created, ...server.workouts] as typeof server.workouts
    await route.fulfill({ json: created, status: 201 })
  })
  const changeSets = (change: (sets: typeof upperBody.sets) => typeof upperBody.sets) => {
    server.workouts = server.workouts.map((workout) =>
      workout.id === 'new' ? { ...workout, sets: change(workout.sets) } : workout,
    )
    return { json: server.workouts[0] }
  }
  await page.route('**/api/v1/fitness/workouts/new/sets', async (route) => {
    server.sent = route.request().postDataJSON()
    const added = {
      ...route.request().postDataJSON(),
      id: `added ${Math.random()}`,
      lastReps: null,
      lastWeightKg: null,
    }
    await route.fulfill(changeSets((sets) => [...sets, added]))
  })
  await page.route('**/api/v1/fitness/workouts/new/sets/*', async (route) => {
    const id = decodeURIComponent(route.request().url().split('/').at(-1) ?? '')
    if (route.request().method() === 'DELETE') {
      await route.fulfill(changeSets((sets) => sets.filter((set) => set.id !== id)))
      return
    }
    server.sent = route.request().postDataJSON()
    await route.fulfill(changeSets((sets) => sets.map((set) => (set.id === id ? { ...set, ...server.sent } : set))))
  })
  await page.route('**/api/v1/fitness/workouts/new/finish', async (route) => {
    server.workouts = server.workouts.map((workout) =>
      workout.id === 'new' ? { ...workout, durationSeconds: 3000, status: 'COMPLETED' } : workout,
    )
    await route.fulfill({ json: server.workouts[0] })
  })
  return server
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: '2027-01-13T10:00:00Z' })
  await mockSession(page)
})

test.afterEach(saveVideo)

test('On a phone a workout opens from the list, can be corrected and deleted', async ({ page }) => {
  await page.setViewportSize({ height: 640, width: 320 })
  const server = await mockFitness(page)
  const main = await openPage(page, '/more')
  await main.getByRole('link', { name: 'Fitness' }).click()
  await main.getByRole('link', { name: 'All workouts' }).click()

  await expect(main.getByText('1 workout last week, 1 so far this week.')).toBeVisible()
  await expect(main.getByRole('link', { name: '5 km run' })).toContainText('5 min 44 s per km')
  await expect(main.getByRole('article')).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await main.getByRole('link', { name: 'Upper body' }).click()

  const detail = main.getByRole('article', { name: 'Upper body' })
  await expect(detail).toContainText('Wednesday, 6 January, 17:30–18:31')
  await expect(detail).toContainText('1,620 kg')
  await expect(detail).toContainText('Pull-ups not included')
  await expect(detail.getByRole('listitem').first()).toHaveText('Bench press4 sets of 6, 67.5 kg')
  await expect(main.getByRole('link', { name: '5 km run' })).toBeHidden()
  await detail.getByRole('button', { name: 'Edit' }).click()

  const form = page.getByRole('dialog', { name: 'Edit workout' })
  await form.getByLabel('Duration').fill('long')
  await form.getByRole('button', { name: 'Save changes' }).click()
  await expect(form.getByLabel('Duration')).toBeFocused()
  await expect(form).toContainText('Write a time up to 24 h, such as 1 h 10 min')
  await form.getByLabel('Duration').fill('50 min')
  await form.getByRole('button', { name: 'Save changes' }).click()
  await expect(form).toBeHidden()
  await expect(detail).toContainText('50 min')
  expect(server.sent).toMatchObject({ durationSeconds: 3000, title: 'Upper body' })

  await detail.getByRole('button', { name: 'Edit' }).click()
  await form.getByRole('button', { name: 'Delete workout' }).click()
  await page.getByRole('dialog', { name: 'Delete this workout?' }).getByRole('button', { name: 'Delete' }).click()
  await expect(main.getByRole('link', { name: '5 km run' })).toBeVisible()
  await expect(main.getByRole('link', { name: 'Upper body' })).toHaveCount(0)
})

test('On a desktop the chosen workout opens next to the list', async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 1440 })
  await mockFitness(page)
  const main = await openPage(page, '/fitness/workouts')

  await expect(main.getByRole('article', { name: '5 km run' })).toContainText('Monday, 11 January, 10:00–10:28')
  await main.getByRole('link', { name: 'Upper body' }).click()
  await expect(main.getByRole('article', { name: 'Upper body' })).toBeVisible()
  await expect(main.getByRole('link', { name: '5 km run' })).toBeVisible()
})

test('A planned workout is logged set by set on a phone and saved', async ({ page }) => {
  await page.setViewportSize({ height: 640, width: 320 })
  const server = await mockFitness(page)
  server.deloadWeek = '2027-01-11'
  const main = await openPage(page, '/fitness/workouts')
  await main.getByRole('link', { name: 'Log workout' }).click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Log workout/)
  await expect(main).toContainText('Copies the exercises and weights from Wednesday, 6 January.')
  await expect(main).toContainText('Deload week: use about 60% of the usual weight.')
  await expect(main.getByRole('listitem').first()).toContainText('Planned today, 2 exercises')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await main.getByRole('button', { exact: true, name: 'Upper body' }).click()

  await expect(main).toContainText('Upper body, started 11:00')
  expect(server.sent).toMatchObject({ planItemId: 'plan', repeatLastByTitle: true, title: 'Upper body' })
  const bench = main.getByRole('region', { name: 'Bench press' })
  await expect(bench).toContainText('0 of 4 sets')
  await bench.getByRole('button', { name: 'More weight' }).click()
  await bench.getByLabel('Reps', { exact: true }).fill('five')
  await bench.getByRole('button', { name: 'Save set 1' }).click()
  await expect(bench.getByLabel('Reps', { exact: true })).toBeFocused()
  await expect(bench).toContainText('Enter whole reps, up to 1000')
  await bench.getByLabel('Reps', { exact: true }).fill('5')
  await bench.getByRole('button', { name: 'Save set 1' }).click()
  await expect(bench).toContainText('1 of 4 sets')
  await expect(bench).toContainText('70 kg × 5')
  await expect(bench.getByLabel('Weight, kg')).toHaveValue('67.5')
  await expect(bench.getByRole('button', { name: 'Save set 2' })).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await bench.getByRole('checkbox', { name: 'Set 3 done' }).click()
  await expect(bench).toContainText('2 of 4 sets')
  await bench.getByRole('button', { name: 'Remove set 2' }).click()
  await expect(bench).toContainText('2 of 3 sets')
  await bench.getByRole('button', { name: 'Save set 4' }).click()
  await expect(main.getByRole('region', { name: 'Pull-ups' })).toContainText('0 of 3 sets')
  await expect(main).toContainText('Done, 70 kg × 5, 67.5 kg × 6, 67.5 kg × 6')

  await page.reload()
  await expect(main.getByRole('region', { name: 'Pull-ups' })).toBeVisible()
  await main.getByRole('button', { name: 'Finish workout' }).click()
  await expect(main.getByRole('article', { name: 'Upper body' })).toContainText('50 min')
  await expect(main.getByRole('article', { name: 'Upper body' })).toContainText('70 kg × 5')
})

test('An empty workout takes a new exercise and can be discarded', async ({ page }) => {
  const server = await mockFitness(page)
  server.workouts = []
  const main = await openPage(page, '/fitness/workouts/log')
  await main.getByRole('button', { name: 'Empty workout' }).click()
  await main.getByRole('button', { name: 'Add exercise' }).click()

  const dialog = page.getByRole('dialog', { name: 'Add exercise' })
  await dialog.getByRole('button', { name: 'Add exercise' }).click()
  await expect(dialog).toContainText('Enter the exercise')
  await dialog.getByLabel('Exercise').fill('Dips')
  await dialog.getByLabel('Bodyweight only, no added weight').check()
  await dialog.getByRole('button', { name: 'Add exercise' }).click()

  const dips = main.getByRole('region', { name: 'Dips' })
  await expect(dips).toContainText('0 of 1 sets')
  await expect(dips.getByLabel('Weight, kg')).toHaveCount(0)
  expect(server.sent).toMatchObject({ bodyweight: true, exerciseId: 'Dips', setNumber: 1 })
  await dips.getByRole('button', { name: 'Add set' }).click()
  await expect(dips).toContainText('0 of 2 sets')

  await main.getByRole('button', { name: 'Finish workout' }).click()
  await page.getByRole('dialog', { name: 'Discard this workout?' }).getByRole('button', { name: 'Discard' }).click()
  await expect(main.getByRole('heading', { name: 'Log a workout' })).toBeVisible()
})

test('Another activity is saved with its time and distance', async ({ page }) => {
  const server = await mockFitness(page)
  const main = await openPage(page, '/fitness/workouts/log')
  await main.getByRole('button', { exact: true, name: '5 km run' }).click()

  const dialog = page.getByRole('dialog', { name: 'Log other activity' })
  await expect(dialog.getByLabel('Type')).toHaveValue('5 km run')
  await dialog.getByLabel('Type').selectOption('Cycling')
  await dialog.getByLabel('Duration').fill('1 h 10 min')
  await dialog.getByLabel('Distance, optional').fill('24')
  await dialog.getByLabel('Start time, optional').fill('08:15')
  await dialog.getByRole('button', { name: 'Save activity' }).click()

  await expect(main.getByRole('article', { name: 'Cycling' })).toContainText('24 km')
  expect(server.sent).toMatchObject({
    completed: true,
    distanceMeters: 24_000,
    durationSeconds: 4200,
    kind: 'OTHER',
    startTime: '08:15',
  })
})

test('A training week is planned, shown for three weeks and made lighter', async ({ page }) => {
  await page.setViewportSize({ height: 640, width: 320 })
  const server = await mockFitness(page)
  server.plan = []
  const main = await openPage(page, '/fitness/calendar')
  await main.getByRole('button', { name: 'Plan week' }).click()

  const dialog = page.getByRole('dialog', { name: 'Weekly plan' })
  await dialog.getByLabel('Wednesday').check()
  await dialog.getByRole('button', { name: 'Save plan' }).click()
  await expect(dialog).toContainText('Enter a name')
  const wednesday = dialog.getByRole('group', { name: 'Wednesday' })
  await wednesday.getByLabel('Name').fill('Upper body')
  await wednesday.getByLabel('Time, optional').fill('17:30')
  await dialog.getByRole('button', { name: 'Save plan' }).click()

  await expect(main.getByRole('heading', { name: '11–31 January' })).toBeVisible()
  expect(server.plan).toHaveLength(7)
  expect(server.plan[2]).toMatchObject({ kind: 'STRENGTH', plannedTime: '17:30', recoveryDay: false })
  const thisWeek = main.getByRole('region', { name: '11–17 January, this week' })
  await expect(thisWeek).toContainText('2 workouts, 5 recovery days')
  await expect(thisWeek.getByRole('listitem').first()).toHaveText('Mon 115 km runDone')
  await expect(thisWeek.getByRole('listitem').nth(2)).toHaveText('Wed 13Upper bodyPlanned')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await main
    .getByRole('region', { name: '25–31 January' })
    .getByRole('button', { name: 'Make it a deload week' })
    .click()
  const lighter = main.getByRole('region', { name: '25–31 January, deload week' })
  await expect(lighter).toContainText('Same 1 workout with about 60% of the usual weight.')
  await lighter.getByRole('button', { name: 'Back to full weight' }).click()
  await expect(lighter).toHaveCount(0)

  await main.getByRole('link', { name: 'Previous 3 weeks' }).click()
  await expect(main.getByRole('heading', { name: '21 December–10 January' })).toBeVisible()
  await expect(main.getByRole('region', { name: '4–10 January' }).getByRole('listitem').nth(2)).toHaveText(
    'Wed 6Upper bodyDone',
  )
  await expect(main.getByRole('region', { name: '21–27 December' })).toContainText('Not done')
})

test('The dashboard shows the next workout and starts it', async ({ page }) => {
  await page.setViewportSize({ height: 640, width: 320 })
  await mockFitness(page)
  const main = await openPage(page, '/fitness')

  const next = main.getByRole('region', { name: 'Upper body' })
  await expect(next).toContainText('Next, today at 17:30')
  await expect(next.getByRole('listitem').first()).toHaveText('Bench press4 × 6, 67.5 kg')
  await expect(next).toContainText('Sets and weights from Wednesday, 6 January.')
  await expect(main.getByRole('region', { name: 'Recent workouts' }).getByRole('listitem').first()).toHaveText(
    '11 Jan5 km run28 min 40 s, 5 km',
  )
  const week = main.getByRole('region', { name: 'This week' })
  await expect(week).toContainText('1 of 3 done')
  await expect(week.getByRole('listitem').first()).toHaveText('Mon 115 km runActual 28 min 40 s')
  await expect(week.getByRole('listitem').nth(1)).toHaveText('Tue 12Recovery')
  await expect(week.getByRole('listitem').nth(2)).toHaveText('Wed 13Upper bodyPlanned 17:30')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await next.getByRole('button', { name: 'Start workout' }).click()

  await expect(main).toContainText('Upper body, started 11:00')
  await page.goBack()
  await main.getByRole('link', { name: 'Continue workout' }).click()
  await expect(main.getByRole('region', { name: 'Bench press' })).toBeVisible()
})

test('Exercises planned for a day are shown on the dashboard and open in the log', async ({ page }) => {
  await page.setViewportSize({ height: 640, width: 320 })
  const server = await mockFitness(page)
  const main = await openPage(page, '/fitness/calendar')
  await main.getByRole('button', { name: 'Edit weekly plan' }).click()

  const dialog = page.getByRole('dialog', { name: 'Weekly plan' })
  const wednesday = dialog.getByRole('group', { exact: true, name: 'Wednesday' })
  await wednesday.getByRole('button', { name: 'Plan exercises' }).click()
  const first = wednesday.getByRole('group').first()
  await first.getByLabel('Sets').fill('0')
  await dialog.getByRole('button', { name: 'Save plan' }).click()
  await expect(first.getByRole('combobox', { name: 'Exercise' })).toBeFocused()
  await expect(first).toContainText('Enter the exercise')
  await expect(first).toContainText('1 to 50')
  await first.getByRole('combobox', { name: 'Exercise' }).fill('Bench press')
  await first.getByLabel('Sets').fill('4')
  await first.getByLabel('Reps').fill('6')
  await first.getByLabel('Weight, kg').fill('70')
  await wednesday.getByRole('button', { name: 'Add exercise' }).click()
  await wednesday.getByRole('group').last().getByRole('combobox', { name: 'Exercise' }).fill('Dips')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await dialog.getByRole('button', { name: 'Save plan' }).click()
  await expect(dialog).toBeHidden()
  expect(server.plan[2]?.exercises).toMatchObject([
    { exerciseId: 'Bench press', exerciseName: 'Bench press', reps: 6, sets: 4, weightKg: 70 },
    { bodyweight: true, exerciseId: 'Dips', exerciseName: 'Dips', reps: 8, sets: 3, weightKg: null },
  ])

  await page.getByRole('link', { exact: true, name: 'Dashboard' }).click()
  const next = main.getByRole('region', { name: 'Upper body' })
  await expect(next.getByRole('listitem')).toHaveText(['Bench press4 × 6, 70 kg', 'Dips3 × 8, bodyweight'])
  await next.getByRole('button', { name: 'Start workout' }).click()
  await expect(main.getByRole('region', { name: 'Bench press' })).toContainText('Planned 4 × 6, 70 kg')
  await expect(main).toContainText('Planned 3 × 8, bodyweight.')
})

test('The next workout is moved to a free day', async ({ page }) => {
  await mockFitness(page)
  const main = await openPage(page, '/fitness')

  await main.getByRole('button', { name: 'Move to…' }).click()
  const dialog = page.getByRole('dialog', { name: 'Move Upper body' })
  await dialog.getByLabel('Day').fill('2027-01-17')
  await dialog.getByLabel('Start time, optional').fill('18:15')
  await dialog.getByRole('button', { name: 'Move workout' }).click()
  await expect(dialog.getByLabel('Day')).toHaveAccessibleDescription(/already has a planned or logged workout/)

  await dialog.getByLabel('Day').fill('2027-01-14')
  await dialog.getByRole('button', { name: 'Move workout' }).click()
  await expect(dialog).toBeHidden()
  await expect(main.getByRole('region', { name: 'Upper body' })).toContainText('Next, tomorrow at 18:15')
  await expect(main.getByRole('region', { name: 'This week' }).getByRole('listitem').nth(2)).toHaveText(
    'Wed 13Recovery',
  )
})

test('A new user plans the training week from the dashboard', async ({ page }) => {
  const server = await mockFitness(page)
  server.plan = []
  server.workouts = []
  const main = await openPage(page, '/fitness')
  await expect(main.getByRole('link', { name: 'Log a workout' })).toBeVisible()
  await main.getByRole('button', { name: 'Plan week' }).click()

  const dialog = page.getByRole('dialog', { name: 'Weekly plan' })
  await dialog.getByLabel('Friday').check()
  await dialog.getByLabel('Name').fill('Full body')
  await dialog.getByRole('button', { name: 'Save plan' }).click()
  await expect(main.getByRole('region', { name: 'Full body' })).toContainText('Next, on Friday, 15 January')
})

test('Progress shows how the weight and the volume of an exercise change', async ({ page }) => {
  await page.setViewportSize({ height: 640, width: 320 })
  await mockFitness(page)
  const main = await openPage(page, '/fitness/progress')

  await expect(main.getByLabel('Exercise')).toHaveValue('Bench press')
  await expect(main.getByText('67.5 kg for 4 sets of 6, up from 60 kg on 18 November.')).toBeVisible()
  const weight = main.getByRole('region', { name: 'Weight per set, kg' })
  await expect(weight.getByRole('listitem').nth(2)).toHaveText('6 Jan 67.5')
  await expect(weight.getByRole('listitem').last()).toHaveText('13 Jan Planned today: 70')
  const volume = main.getByRole('region', { name: 'Volume, sets × reps × kg' })
  await expect(volume.getByRole('listitem').nth(1)).toHaveText('2 Dec 1,250')
  await expect(volume).toContainText('Volume fell on 2 December, when the weight went up.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await main.getByLabel('Exercise').selectOption('Pull-ups')
  await expect(main.getByText('No saved sets of this exercise yet.')).toBeVisible()
})
