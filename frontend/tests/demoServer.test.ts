import { afterEach, beforeEach, expect, test, vi } from 'vitest'

const storage = vi.hoisted(() => {
  const items = new Map<string, string>()
  const fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('window', { location: { href: 'http://localhost:3000/' } })
  vi.stubGlobal('document', { cookie: '' })
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    removeItem: (key: string) => items.delete(key),
    setItem: (key: string, value: string) => items.set(key, value),
  })
  return { fetchMock, items }
})

import { getAudioTracks } from '@api/audioTracks/audioTracks.api'
import { axiosInstance, getApiProblem } from '@api/axiosInstance/axiosInstance'
import { getCalendar } from '@api/calendar/calendar.api'
import { getDashboard } from '@api/dashboard/dashboard.api'
import { endDemo, startDemo } from '@api/demoMode/demoMode'
import { getExerciseProgress, getExercises, getLastSets } from '@api/exercises/exercises.api'
import { getCategoryTrends, getFinanceSummary, getYearlyReport } from '@api/financeReports/financeReports.api'
import { getFitnessSummary, movePlannedWorkout } from '@api/fitness/fitness.api'
import { getFocusSummary } from '@api/focus/focus.api'
import { acceptFocusSuggestion, getFocusProgression } from '@api/focusProgression/focusProgression.api'
import { cancelFocusSession, finishFocusSession, startFocusSession } from '@api/focusSessions/focusSessions.api'
import { clearHabitDay, createHabit, getHabits, setHabitDay, updateHabit } from '@api/habits/habits.api'
import { getMe, updateMe } from '@api/me/me.api'
import { getMeditationSummary } from '@api/meditation/meditation.api'
import { getPlanItems, importPlanItems } from '@api/planItems/planItems.api'
import { confirmPlannedPayment, getPlannedPayments } from '@api/plannedPayments/plannedPayments.api'
import { getMonthlyReview, getWeeklyReview, saveWeeklyReview } from '@api/reviews/reviews.api'
import { createTask, getTasks } from '@api/tasks/tasks.api'
import { createTransaction, deleteTransaction } from '@api/transactions/transactions.api'
import { createWorkout, finishWorkout } from '@api/workouts/workouts.api'

axiosInstance.defaults.adapter = 'fetch'

const readProblem = async (request: Promise<unknown>) => getApiProblem(await request.catch((error: unknown) => error))

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2027-01-13T16:18:00'), toFake: ['Date'] })
  startDemo()
})

afterEach(() => {
  expect(storage.fetchMock).not.toHaveBeenCalled()
  storage.fetchMock.mockReset()
  endDemo()
  vi.useRealTimers()
})

test('changes stay until the demo ends and a new demo starts afresh', async () => {
  await updateMe({ name: 'Sam' })
  await expect(getMe()).resolves.toMatchObject({ name: 'Sam', onboardingCompleted: true })

  endDemo()
  expect(storage.items.size).toBe(0)
  startDemo()
  await expect(getMe()).resolves.toMatchObject({ name: 'Alex' })
})

test('a refused change leaves the data as it was', async () => {
  const before = await getTasks()

  const problem = await readProblem(createTask({ priorityDate: '2027-01-13', title: 'Fourth' }))

  expect(problem).toMatchObject({ code: 'PRIORITY_LIMIT_REACHED', status: 409 })
  await expect(getTasks()).resolves.toEqual(before)
})

test.each([
  '2027-01-01T00:05:00',
  '2027-01-31T23:55:00',
  '2027-02-28T12:00:00',
  '2027-03-28T10:00:00',
  '2028-02-29T07:20:00',
])('every screen has sample data on %s', async (moment) => {
  vi.setSystemTime(new Date(moment))
  const month = moment.slice(0, 7)

  const dashboard = await getDashboard()
  expect(dashboard).toMatchObject({ date: moment.slice(0, 10), emptyState: false })
  expect(dashboard.priorities).toHaveLength(3)

  const [exercise] = await getExercises()
  const id = exercise?.id ?? ''
  await expect(getLastSets({ id })).resolves.toHaveLength(3)
  expect((await getExerciseProgress({ id })).points.length).toBeGreaterThan(5)

  const focus = await getFocusSummary()
  expect(focus.weekDays).toHaveLength(7)
  const { lastWeek } = await getFocusProgression()
  expect(lastWeek.actualSeconds).toBeGreaterThan(0)
  expect((await getMeditationSummary()).allTimeSessions).toBeGreaterThan(50)
  expect((await getFitnessSummary()).plannedWorkoutsInWeek).toBe(3)

  const { days } = await getCalendar({ from: `${month}-01`, to: `${month}-28` })
  expect(days).toHaveLength(28)
  const report = await getYearlyReport()
  expect(report.months).toHaveLength(12)
  const { categories, months } = await getCategoryTrends({ months: 6 })
  expect(months).toHaveLength(6)
  expect(categories.every(({ monthlyTotals }) => monthlyTotals.length === 6)).toBe(true)
  expect((await getWeeklyReview()).focusCompletedSessions).toBeGreaterThan(0)
  expect((await getMonthlyReview()).recentMonthsFinance).toHaveLength(4)
  await expect(getAudioTracks()).resolves.toMatchObject({ tracks: [] })
})

test('a skipped day keeps a streak, a missed one ends it and new days leave the past alone', async () => {
  const week = { from: '2027-01-07', to: '2027-01-13' }
  const [read, meditate, train] = await getHabits(week)
  expect(read).toMatchObject({ currentStreak: 11, name: 'Read 20 pages' })
  expect(read?.days.map(({ status }) => status)).toEqual(['DONE', 'DONE', 'SKIPPED', 'DONE', 'DONE', 'DONE', 'PENDING'])
  expect(meditate?.days.at(-1)?.status).toBe('DONE')
  expect(train?.days.filter(({ status }) => status === 'OFF')).toHaveLength(4)
  const id = read?.id ?? ''

  await expect(setHabitDay({ date: '2027-01-13', id, status: 'DONE' })).resolves.toMatchObject({ currentStreak: 12 })
  await expect(clearHabitDay({ date: '2027-01-11', id })).resolves.toMatchObject({ currentStreak: 2 })
  await updateHabit({ id, name: 'Read', scheduledDays: [1], source: 'MANUAL' })
  const [changed] = await getHabits(week)
  expect(changed?.days.map(({ status }) => status).slice(-3)).toEqual(['MISSED', 'DONE', 'OFF'])

  await expect(readProblem(setHabitDay({ date: '2027-01-14', id, status: 'DONE' }))).resolves.toMatchObject({
    status: 400,
  })
  await expect(
    readProblem(setHabitDay({ date: '2027-01-13', id: meditate?.id ?? '', status: 'DONE' })),
  ).resolves.toMatchObject({ status: 400 })
  await expect(createHabit({ name: 'Walk', scheduledDays: [3], source: 'MANUAL' })).resolves.toMatchObject({
    currentStreak: 0,
    days: [{ date: '2027-01-13', status: 'PENDING' }],
  })
})

test('the month adds up and a deleted payment opens its bill again', async () => {
  const bill = (await getPlannedPayments()).find(({ status, title }) => status === 'PLANNED' && title === 'Internet')
  const before = await getFinanceSummary()

  const paid = await confirmPlannedPayment({
    actualAmountMinor: 8000,
    clientId: crypto.randomUUID(),
    id: bill?.id ?? '',
  })
  await createTransaction({ amountMinor: 1500, clientId: crypto.randomUUID(), title: 'Tea', type: 'EXPENSE' })
  const after = await getFinanceSummary()

  expect(after.confirmedExpenses.amountMinor - before.confirmedExpenses.amountMinor).toBe(9500)
  expect(after.balance.amountMinor).toBe(
    after.confirmedIncome.amountMinor - after.confirmedExpenses.amountMinor - after.confirmedSavings.amountMinor,
  )
  expect(before.awaitingRecurringExpenses.amountMinor - after.awaitingRecurringExpenses.amountMinor).toBe(7000)

  await deleteTransaction({ id: paid.id })
  await expect(getPlannedPayments()).resolves.toContainEqual(bill)
})

test('a cancelled focus session leaves no trace', async () => {
  const before = await getFocusSummary()
  const { id } = await startFocusSession({})
  await expect(cancelFocusSession({ id })).resolves.toMatchObject({ status: 'CANCELLED' })

  await expect(getFocusSummary()).resolves.toEqual(before)
})

test('a focus session runs, is counted and blocks a second one', async () => {
  const before = await getFocusSummary()
  const { id } = await startFocusSession({})
  await expect(readProblem(startFocusSession({}))).resolves.toMatchObject({ status: 409 })

  vi.setSystemTime(new Date('2027-01-13T17:08:00'))
  await expect(finishFocusSession({ id })).resolves.toMatchObject({ actualSeconds: 3000, status: 'COMPLETED' })

  const after = await getFocusSummary()
  expect(after.todayActualSeconds - before.todayActualSeconds).toBe(3000)
  expect(after.activeSession).toBeNull()
})

test('an accepted suggestion raises the weekly target once', async () => {
  const suggestions = []
  for (const day of ['06', '13', '20', '27']) {
    vi.setSystemTime(new Date(`2027-01-${day}T16:18:00`))
    startDemo()
    suggestions.push((await getFocusProgression()).suggestion)
  }
  expect(suggestions.some((suggestion) => suggestion?.kind === 'INCREASE')).toBe(true)

  const { suggestion } = await getFocusProgression()
  const { weeklyTotalSeconds } = await acceptFocusSuggestion({ id: suggestion?.id ?? '' })
  expect(weeklyTotalSeconds).toBe(suggestion?.weeklyTotalSeconds)
  expect((await getFocusProgression()).suggestion).toBeNull()
})

test('a planned workout can move to a free day only and repeats the last sets', async () => {
  await expect(
    readProblem(movePlannedWorkout({ fromDate: '2027-01-13', toDate: '2027-01-15' })),
  ).resolves.toMatchObject({ code: 'TARGET_DATE_HAS_WORKOUT' })
  await movePlannedWorkout({ fromDate: '2027-01-13', toDate: '2027-01-14' })
  const { weekSchedule } = await getFitnessSummary()
  expect(weekSchedule.map(({ summary }) => summary.workoutTitle)).toEqual([
    'Upper body',
    null,
    null,
    'Lower body',
    'Full body',
    null,
    null,
  ])

  const { id, sets } = await createWorkout({ kind: 'STRENGTH', repeatLastByTitle: true, title: 'Lower body' })
  expect(sets).toHaveLength(6)
  expect(sets[0]).toMatchObject({ completed: false, lastWeightKg: sets[0]?.weightKg })
  await expect(finishWorkout({ id })).resolves.toMatchObject({ exerciseCount: 0, status: 'COMPLETED' })
})

test('an import replaces open blocks and keeps the finished ones', async () => {
  const items = [
    { date: '2027-01-13', durationSeconds: 1800, startTime: '20:00', title: 'Read', type: 'TASK' as const },
  ]
  await importPlanItems({ from: '2027-01-13', items, replaceExisting: true, to: '2027-01-13' })

  const plan = await getPlanItems({ date: '2027-01-13' })
  expect(plan.items.filter(({ status }) => status === 'PLANNED').map(({ title }) => title)).toEqual(['Read'])
  expect(plan.items.some(({ status }) => status === 'DONE')).toBe(true)
})

test('the priorities of a review become the tasks of the next week', async () => {
  const { nextWeekStart, weekStart } = await getWeeklyReview()
  await saveWeeklyReview({ nextWeekPriorities: ['Rest', 'Read'], weekStart })
  await saveWeeklyReview({ markCompleted: true, nextWeekPriorities: ['Read'], weekStart })

  const tasks = await getTasks({ priorityDate: nextWeekStart })
  expect(tasks.map(({ title }) => title)).toEqual(['Read'])
  expect((await getWeeklyReview()).completedAt).not.toBeNull()
})
