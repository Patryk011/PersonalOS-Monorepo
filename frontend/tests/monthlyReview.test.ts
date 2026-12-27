import { expect, test } from 'vitest'

import type { TMonthlyReview } from '@hooks/api/reviews/useMonthlyReview/useMonthlyReview.types'

import {
  toCharts,
  toExpensesNote,
  toFocusNote,
  toLead,
  toWorkoutNote,
} from '@views/MonthlyReviewView/MonthlyReviewView.utils'

const toMoney = (amountMinor: number) => ({ amountMinor, currency: 'PLN' })

const toFinance = (month: string, amountMinor: number) => ({
  balance: toMoney(0),
  confirmedExpenses: toMoney(amountMinor),
  confirmedIncome: toMoney(0),
  confirmedSavings: toMoney(0),
  month,
})

const toWeek = (weekStart: string, focusSeconds: number) => ({
  focusSeconds,
  meditationSeconds: 14400,
  weekStart,
  workoutsCompleted: 2,
  workoutsPlanned: 4,
})

const review: TMonthlyReview = {
  confirmedExpenses: toMoney(541230),
  confirmedIncome: toMoney(0),
  confirmedSavings: toMoney(0),
  eveningMeditationSessions: 23,
  month: '2026-12',
  morningMeditationSessions: 29,
  recentMonthsFinance: [toFinance('2026-11', 530500), toFinance('2026-12', 541230)],
  totalFocusSeconds: 246000,
  totalMeditationSeconds: 62400,
  totalMeditationSessions: 52,
  weeks: [toWeek('2026-11-30', 54000), toWeek('2026-12-07', 75000)],
  workoutsCompleted: 14,
  workoutsPlanned: 18,
}

test('sums the month in one sentence, without modules that are off', () => {
  expect(toLead(review, () => true)).toBe(
    'December 2026: 68 h 20 min of focus, 52 meditation sessions, 14 workouts and 5,412.30 PLN in expenses. Weekly charts show the Monday each week starts on.',
  )
  expect(toLead(review, (module) => module === 'FITNESS')).toContain('December 2026: 14 workouts. Weekly')
  expect(toCharts(review, (module) => module !== 'FINANCE').map(({ tone }) => tone)).toEqual([
    'focus',
    'meditation',
    'fitness',
  ])
})

test('names the longest week of focus', () => {
  expect(toFocusNote(review.weeks)).toBe('The week of 7 December was the longest, with 20 h 50 min.')
  expect(toFocusNote([toWeek('2026-11-30', 0)])).toBe('No focus sessions this month.')
})

test('describes workouts with and without a plan', () => {
  expect(toWorkoutNote(review)).toBe('14 of 18 workouts planned in December were done.')
  expect(toWorkoutNote({ ...review, workoutsCompleted: 19 })).toBe('19 workouts in December, 18 planned.')
  expect(toWorkoutNote({ ...review, workoutsCompleted: 1, workoutsPlanned: 0 })).toBe(
    '1 workout in December, nothing planned.',
  )
})

test('compares expenses with the month before', () => {
  expect(toExpensesNote(review.recentMonthsFinance)).toBe('December was 107.30 PLN above November.')
  expect(toExpensesNote([toFinance('2026-11', 200), toFinance('2026-12', 100)])).toBe(
    'December was 1.00 PLN below November.',
  )
  expect(toExpensesNote([toFinance('2026-11', 0), toFinance('2026-12', 100)])).toBeUndefined()
})
