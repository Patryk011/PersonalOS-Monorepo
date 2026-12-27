import { expect, test } from 'vitest'

import type { TFinanceSummary } from '@hooks/useFinanceSummary/useFinanceSummary.types'

import { toSpending } from '@views/FinanceDashboardView/sections/CategorySpending/CategorySpending.utils'
import { toIncomeItem } from '@views/FinanceDashboardView/sections/ExpectedIncome/ExpectedIncome.utils'
import { isSummaryEmpty } from '@views/FinanceDashboardView/sections/FinanceOverview/FinanceOverview.utils'
import { toMonthNote } from '@views/FinanceDashboardView/sections/GoalProgress/GoalProgress.utils'
import { toBalanceText } from '@views/FinanceDashboardView/sections/MonthBalance/MonthBalance.utils'
import { toExpensesText } from '@views/FinanceDashboardView/sections/MonthExpenses/MonthExpenses.utils'
import { toComparison } from '@views/FinanceDashboardView/sections/PreviousMonth/PreviousMonth.utils'

const toMoney = (amountMinor: number) => ({ amountMinor, currency: 'PLN' })

const nothing = toMoney(0)

const summary = (change: Partial<TFinanceSummary>): TFinanceSummary => ({
  awaitingRecurringExpenses: nothing,
  balance: nothing,
  categories: [],
  confirmedExpenses: nothing,
  confirmedIncome: nothing,
  confirmedRecurringExpenses: nothing,
  confirmedSavings: nothing,
  month: '2027-01',
  plannedExpenses: nothing,
  plannedIncome: nothing,
  plannedIncomeItems: [],
  previousMonth: '2026-12',
  previousMonthExpensesToSameDay: nothing,
  previousMonthSavingsRatePercent: 0,
  previousMonthTotalExpenses: nothing,
  recurringBills: [],
  savingsGoals: [],
  savingsRatePercent: 0,
  ...change,
})

const category = (name: string, spent: number) => ({
  categoryId: name,
  categoryName: name,
  limit: nothing,
  remaining: nothing,
  spent: toMoney(spent),
})

test('knows when there is nothing to show', () => {
  expect(isSummaryEmpty(summary({}))).toBe(true)
  expect(isSummaryEmpty(summary({ confirmedIncome: toMoney(1) }))).toBe(false)
  expect(isSummaryEmpty(summary({ categories: [category('Groceries', 0)] }))).toBe(false)
})

test('explains the balance', () => {
  const month = summary({
    confirmedExpenses: toMoney(385800),
    confirmedIncome: toMoney(850000),
    confirmedSavings: toMoney(100000),
  })

  expect(toBalanceText(month)).toBe('8,500.00 income, less 3,858.00 expenses and 1,000.00 savings')
})

test.each([
  [
    580000,
    385800,
    64000,
    '1,942.00 PLN of the plan is left. 640.00 PLN of it is for bills you have not confirmed yet.',
  ],
  [580000, 385800, 0, '1,942.00 PLN of the plan is left.'],
  [400000, 385800, 64000, '142.00 PLN of the plan is left. Bills of 640.00 PLN are not confirmed yet.'],
  [300000, 385800, 0, '858.00 PLN over the plan.'],
  [0, 385800, 0, 'There is no plan to compare with yet. It is the sum of your budgets and recurring expenses.'],
])('explains a plan of %i with %i spent and %i awaiting', (planned, spent, awaiting, text) => {
  const month = summary({
    awaitingRecurringExpenses: toMoney(awaiting),
    confirmedExpenses: toMoney(spent),
    plannedExpenses: toMoney(planned),
  })

  expect(toExpensesText(month)).toBe(text)
})

test('sorts spending and shows expenses without a category', () => {
  const month = summary({
    categories: [category('Alcohol', 0), category('Fuel', 4600), category('Groceries', 48640)],
    confirmedExpenses: toMoney(300000),
    confirmedRecurringExpenses: toMoney(240000),
  })

  expect(toSpending(month).map(({ amountMinor, name }) => [name, amountMinor])).toEqual([
    ['Groceries', 48640],
    ['No category', 6760],
    ['Fuel', 4600],
  ])
})

test('compares with the same day of a shorter month', () => {
  const month = summary({ confirmedExpenses: toMoney(385800), previousMonthExpensesToSameDay: toMoney(392150) })

  expect(toComparison(month, new Date('2027-01-13T10:00'))).toMatchObject({
    facts: [{ label: 'Spent by 13 December' }, { note: '63.50 PLN less' }, { label: 'Whole of December' }],
    title: 'Compared with December',
  })
  expect(toComparison(month, new Date('2027-03-31T10:00')).facts[0]?.label).toBe('Spent by 28 February')
})

test('shows what was received and when', () => {
  const payment = {
    confirmedAmount: null,
    confirmedDate: null,
    confirmedTransactionId: 'paid',
    dueDate: '2027-01-10',
    id: 'salary',
    plannedAmount: toMoney(850000),
    sourceId: 'salary',
    sourceType: 'INCOME',
    status: 'CONFIRMED',
    title: 'Salary',
    yearMonth: '2027-01',
  } as const
  const paid = {
    amount: toMoney(860000),
    categoryId: null,
    categoryName: null,
    date: '2027-01-08',
    id: 'paid',
    note: null,
    recurring: true,
    title: 'Salary',
    type: 'INCOME',
  } as const

  expect(toIncomeItem(payment, [paid])).toMatchObject({ amount: '8,600.00 PLN', note: 'Received 8 Jan' })
  expect(toIncomeItem({ ...payment, confirmedTransactionId: null }, [])).toMatchObject({
    note: 'Planned for 10 Jan',
    state: 'planned',
  })
})

test('tells what this month adds to a goal', () => {
  const contribution = (date: string, confirmed: boolean) => ({
    amount: toMoney(50000),
    confirmed,
    date,
    goalId: 'goal',
    id: date,
    note: null,
  })
  const goal = {
    contributions: [contribution('2027-01-15', false), contribution('2026-12-10', true)],
    id: 'goal',
    monthlyPlan: nothing,
    name: 'Trip',
    savedAmount: toMoney(50000),
    targetAmount: toMoney(900000),
    targetDate: null,
  }

  expect(toMonthNote(goal, '2027-01')).toBe('500.00 PLN planned this month')
  expect(toMonthNote(goal, '2026-12')).toBe('500.00 PLN added this month')
  expect(toMonthNote(goal, '2026-11')).toBe('Nothing added this month')
})
