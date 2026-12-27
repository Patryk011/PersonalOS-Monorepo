import type { TSchemas } from '@api/api.types'

import type { IDemoWeeklyReview, TDemoRoutes } from '../demoServer.types'
import {
  applyChanges,
  isWithin,
  listDays,
  moveDay,
  moveMonth,
  sumOf,
  toMonthEnd,
  toText,
  toWeekStart,
} from '../demoServer.utils'
import { listMonths, toMonthTotal, toRangeTotals } from '../financeRoutes/financeRoutes.utils'
import { listFocusDays } from '../focusRoutes/focusRoutes.utils'
import { countWorkouts, listMeditated, planPriorities, toWeeklyReview } from './reviewRoutes.utils'

export const reviewRoutes: TDemoRoutes = {
  'GET /monthly-reviews': ({ now, params, state, today }): TSchemas['MonthlyReviewResponse'] => {
    const month = params.month ?? moveMonth(today.slice(0, 7), -1)
    const from = `${month}-01`
    const to = toMonthEnd(month)
    const focusDays = listFocusDays(state, now, from, to)
    const meditated = listMeditated(state, from, to)
    const { workoutsCompleted, workoutsPlanned } = countWorkouts(state, from, to)
    const weekStarts = new Set(listDays(from, to).map((day) => toWeekStart(day, state.settings.weekStartsOn)))
    return {
      ...toRangeTotals(state, from, to),
      eveningMeditationSessions: meditated.filter(({ timeOfDay }) => timeOfDay === 'EVENING').length,
      month,
      morningMeditationSessions: meditated.filter(({ timeOfDay }) => timeOfDay === 'MORNING').length,
      recentMonthsFinance: listMonths(moveMonth(month, -3), month).map((shown) => toMonthTotal(state, shown)),
      totalFocusSeconds: sumOf(focusDays, ({ actualSeconds }) => actualSeconds),
      totalMeditationSeconds: sumOf(meditated, ({ actualSeconds }) => actualSeconds),
      totalMeditationSessions: meditated.length,
      weeks: [...weekStarts].map((weekStart) => {
        const weekEnd = moveDay(weekStart, 6)
        const firstDay = weekStart > from ? weekStart : from
        return {
          ...countWorkouts(state, firstDay, weekEnd < to ? weekEnd : to),
          focusSeconds: sumOf(
            focusDays.filter(({ date }) => isWithin(date, weekStart, weekEnd)),
            ({ actualSeconds }) => actualSeconds,
          ),
          meditationSeconds: sumOf(
            meditated.filter(({ sessionDate }) => isWithin(sessionDate, weekStart, weekEnd)),
            ({ actualSeconds }) => actualSeconds,
          ),
          weekStart,
        }
      }),
      workoutsCompleted,
      workoutsPlanned,
    }
  },
  'GET /weekly-reviews': ({ now, params, state, today }) =>
    toWeeklyReview(state, now, toWeekStart(params.weekStart ?? moveDay(today, -7), state.settings.weekStartsOn)),
  'PUT /weekly-reviews/:weekStart': (
    { ids: [requested = ''], now, state },
    { difficulties, lessons, markCompleted, nextWeekPriorities, wins }: TSchemas['SaveWeeklyReviewRequest'],
  ) => {
    const weekStart = toWeekStart(requested, state.settings.weekStartsOn)
    const known = state.weeklyReviews.find((review) => review.weekStart === weekStart)
    const review: IDemoWeeklyReview = known ?? {
      completedAt: null,
      difficulties: null,
      id: crypto.randomUUID(),
      lessons: null,
      nextWeekPriorities: [],
      weekStart,
      wins: null,
    }
    if (!known) {
      state.weeklyReviews.push(review)
    }
    const priorities = nextWeekPriorities?.flatMap((title) => toText(title) ?? [])
    applyChanges(review, { difficulties, lessons, nextWeekPriorities: priorities, wins })
    if (priorities) {
      planPriorities(state, now, moveDay(weekStart, 7), priorities)
    }
    if (markCompleted) {
      review.completedAt ??= now.toISOString()
    }
    return toWeeklyReview(state, now, weekStart)
  },
}
