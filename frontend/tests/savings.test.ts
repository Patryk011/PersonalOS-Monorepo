import { expect, test } from 'vitest'

import type { TContribution, TGoal } from '@hooks/api/savingsGoals/useSavings/useSavings.types'
import { toForecast } from '@hooks/api/savingsGoals/useSavings/useSavings.utils'

import { toResultText } from '@views/SavingsGoalsView/sections/ContributionForm/ContributionForm.utils'
import { toGoalText } from '@views/SavingsGoalsView/sections/GoalCard/GoalCard.utils'
import { readGoal, validateGoal } from '@views/SavingsGoalsView/sections/GoalForm/GoalForm.utils'
import { toMonths } from '@views/SavingsGoalsView/sections/MonthsBar/MonthsBar.utils'
import { toAnswer } from '@views/SavingsGoalsView/sections/WhatIf/WhatIf.utils'

const today = new Date('2027-01-13T10:00')

const toMoney = (amountMinor: number) => ({ amountMinor, currency: 'PLN' })

const contribution = (date: string, confirmed = true): TContribution => ({
  amount: toMoney(50000),
  confirmed,
  date,
  goalId: 'goal',
  id: date,
  note: null,
})

const goal = (change: Partial<TGoal>): TGoal => ({
  contributions: [],
  id: 'goal',
  monthlyPlan: toMoney(0),
  name: 'Goal',
  savedAmount: toMoney(0),
  targetAmount: toMoney(900000),
  targetDate: null,
  ...change,
})

const fund = goal({
  contributions: [contribution('2027-01-08')],
  monthlyPlan: toMoney(100000),
  savedAmount: toMoney(1240000),
  targetAmount: toMoney(2000000),
})

const trip = goal({
  contributions: [contribution('2027-01-15', false), contribution('2026-12-10')],
  monthlyPlan: toMoney(50000),
  savedAmount: toMoney(225000),
})

test('counts from next month when this month is already saved', () => {
  expect(toGoalText(fund, today)).toBe('of 20,000.00 PLN, 62%. At 1,000.00 PLN a month you reach it in September 2027.')
  expect(toGoalText(trip, today)).toBe('of 9,000.00 PLN, 25%. At 500.00 PLN a month you reach it in February 2028.')
})

test('leaves the forecast out when there is nothing to count', () => {
  expect(toForecast(goal({}), 0, today)).toBeUndefined()
  expect(toForecast(goal({}), Number.NaN, today)).toBeUndefined()
  expect(toForecast(goal({}), 1, today)).toBeUndefined()
  expect(toGoalText(goal({ savedAmount: toMoney(900000), targetDate: '2027-06-01' }), today)).toBe(
    'of 9,000.00 PLN, 100%. You reached this goal. Your date is 1 June 2027.',
  )
})

test('compares a higher amount with the current plan', () => {
  const current = toForecast(fund, 100000, today)
  const next = toForecast(fund, 150000, today)

  expect(toAnswer(next, current, today)).toBe('You would reach it in July, 2 months sooner.')
  expect(toAnswer(current, current, today)).toBe('You would reach it in September, the same month as now.')
  expect(toAnswer(next, undefined, today)).toBe('You would reach it in July.')
  expect(toAnswer(undefined, current, today)).toBe('Enter an amount to see when you would reach it.')
})

test('names the months of a short plan only', () => {
  const next = { count: 3, first: new Date('2027-02-01T00:00'), last: new Date('2027-04-01T00:00') }

  expect(toMonths(next, 8)).toEqual(['Feb', 'Mar', 'Apr'])
  expect(toMonths(next, 13)).toEqual([])
})

test('tells what a contribution changes', () => {
  expect(toResultText(trip, 50000, false)).toBe('After this: 2,750.00 PLN, 31%.')
  expect(toResultText(trip, Number.NaN, false)).toBe('After this: 2,250.00 PLN, 25%.')
  expect(toResultText(trip, 50000, true)).toContain('saved as planned')
})

test('reads a goal', () => {
  const data = new FormData()
  data.set('name', ' Trip ')
  data.set('target', '9 000')

  expect(readGoal(data, 'PLN')).toEqual({
    monthlyPlanMinor: 0,
    name: 'Trip',
    targetAmountMinor: 900000,
    targetDate: '',
  })
  data.set('monthly', 'some')
  data.set('target', '0')
  expect(validateGoal(readGoal(data, 'PLN'))).toEqual({
    monthly: 'Enter an amount, or leave it empty',
    target: 'Enter an amount above 0',
  })
})
