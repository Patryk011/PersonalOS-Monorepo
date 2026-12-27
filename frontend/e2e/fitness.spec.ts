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

const mockFitness = async (page: Page) => {
  const server = { sent: {}, workouts: [run, upperBody] }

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
