import type { TSchemas } from '@api/api.types'

import type { IDemoState } from '../demoServer.types'
import { listDays, moveDay, sumOf } from '../demoServer.utils'
import { countRange, toMoney, toRangeTotals } from '../financeRoutes/financeRoutes.utils'
import { findPlanDay, hasPlannedWorkout, listWorkouts } from '../fitnessRoutes/fitnessRoutes.utils'
import { listFocusDays } from '../focusRoutes/focusRoutes.utils'
import { listMeditation, toMeditationDay } from '../meditationRoutes/meditationRoutes.utils'
import { addTask, listPriorities, toPriority } from '../plannerRoutes/plannerRoutes.utils'

const mostPriorities = 3

const toKey = (title: string) => title.trim().toLowerCase()

export const countWorkouts = (state: IDemoState, from: string, to: string) => ({
  workoutsCompleted: listWorkouts(state, from, to).filter(({ status }) => status === 'COMPLETED').length,
  workoutsPlanned: listDays(from, to).filter((day) => hasPlannedWorkout(findPlanDay(state, day))).length,
})

export const listMeditated = (state: IDemoState, from: string, to: string) =>
  listMeditation(state, from, to).filter(({ status }) => status === 'COMPLETED')

export const toWeeklyReview = (state: IDemoState, now: Date, weekStart: string): TSchemas['WeeklyReviewResponse'] => {
  const weekEnd = moveDay(weekStart, 6)
  const nextWeekStart = moveDay(weekStart, 7)
  const saved = state.weeklyReviews.find((review) => review.weekStart === weekStart)
  const focusDailyStats = listFocusDays(state, now, weekStart, weekEnd)
  const meditated = listMeditated(state, weekStart, weekEnd)
  const { transactions } = countRange(state, weekStart, weekEnd)
  const [largest] = transactions
    .filter(({ type }) => type === 'EXPENSE')
    .toSorted((first, second) => second.amountMinor - first.amountMinor)
  const nextWeekPlannerTasks = listPriorities(state, nextWeekStart)
  return {
    ...countWorkouts(state, weekStart, weekEnd),
    ...toRangeTotals(state, weekStart, weekEnd),
    completedAt: saved?.completedAt ?? null,
    difficulties: saved?.difficulties ?? null,
    focusActualSeconds: sumOf(focusDailyStats, ({ actualSeconds }) => actualSeconds),
    focusCompletedSessions: sumOf(focusDailyStats, ({ completedSessions }) => completedSessions),
    focusDailyStats,
    focusPlannedSeconds: sumOf(focusDailyStats, ({ plannedSeconds }) => plannedSeconds),
    id: saved?.id ?? null,
    incomeItems: transactions
      .filter(({ type }) => type === 'INCOME')
      .toReversed()
      .map(({ amountMinor, date, title }) => ({ amount: toMoney(state, amountMinor), date, title })),
    largestExpense: largest ? { amount: toMoney(state, largest.amountMinor), title: largest.title } : null,
    lessons: saved?.lessons ?? null,
    meditationActualSeconds: sumOf(meditated, ({ actualSeconds }) => actualSeconds),
    meditationCompletedSessions: meditated.length,
    meditationPlannedSlots: listDays(weekStart, weekEnd)
      .map((day) => toMeditationDay(state, now, day))
      .flatMap(({ evening, morning }) => [evening, morning])
      .filter(({ plannedTime }) => plannedTime !== null).length,
    nextWeekPlannerTasks,
    nextWeekPriorities: saved?.nextWeekPriorities ?? nextWeekPlannerTasks.map(({ title }) => title),
    nextWeekStart,
    weekEnd,
    weekStart,
    wins: saved?.wins ?? null,
  }
}

/** Makes the chosen priorities the top tasks of the next week and frees the ones that were taken out. */
export const planPriorities = (state: IDemoState, now: Date, day: string, titles: ReadonlyArray<string>) => {
  const wanted = new Set(titles.map(toKey))
  const known = listPriorities(state, day)
  known
    .filter(({ status, title }) => status !== 'DONE' && !wanted.has(toKey(title)))
    .forEach((task) => Object.assign(task, { priorityDate: null, priorityRank: null }))
  titles.forEach((title, index) => {
    const task = known.find((candidate) => toKey(candidate.title) === toKey(title))
    if (task) {
      Object.assign(task, toPriority(state, day, index + 1, task.id))
      return
    }
    const isFree = listPriorities(state, day).length < mostPriorities
    addTask(state, now, { title, ...(isFree && { priorityDate: day, priorityRank: index + 1 }) })
  })
}
