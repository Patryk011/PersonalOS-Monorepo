import { expect, test } from 'vitest'

import type { TMonthTotal } from '@hooks/api/financeReports/useMonthReport/useMonthReport.types'

import { toMonthLabels, toTrendRows } from '@views/FinanceReportsView/sections/CategoryTrends/CategoryTrends.utils'
import { findPhoneMonths, toWholeAmount } from '@views/FinanceReportsView/sections/MonthChart/MonthChart.utils'
import {
  isMonthEmpty,
  toBalance,
  toEndBalance,
  toRateFacts,
} from '@views/FinanceReportsView/sections/MonthReport/MonthReport.utils'
import { toHighestText } from '@views/FinanceReportsView/sections/YearReport/YearReport.utils'

const toMoney = (amountMinor: number) => ({ amountMinor, currency: 'PLN' })

const toTotal = (month: string, income: number, expenses: number, savings: number): TMonthTotal => ({
  balance: toMoney(income - expenses - savings),
  confirmedExpenses: toMoney(expenses),
  confirmedIncome: toMoney(income),
  confirmedSavings: toMoney(savings),
  month,
})

const toRow = (name: string, totals: Array<number>) => ({
  categoryId: name,
  categoryName: name,
  monthlyTotals: totals.map(toMoney),
})

const january = toTotal('2027-01', 850000, 385800, 100000)

const december = toTotal('2026-12', 930000, 541230, 150000)

const plan = { expenses: toMoney(580000), income: toMoney(970000), savings: toMoney(150000) }

test('forecasts the end of a month with a plan', () => {
  expect(toBalance({ isPast: false, plan, total: january })).toEqual({ label: 'So far', value: '3,642.00 PLN' })
  expect(toEndBalance({ isPast: false, plan, total: january })).toEqual({
    amount: '2,400.00 PLN',
    label: 'At the end of January',
  })
  expect(toBalance({ isPast: true, plan, total: december }).label).toBe('At the end of December')
  expect(toEndBalance({ isPast: true, plan, total: december })).toBeFalsy()
})

test('leaves out the savings rate of a month without income', () => {
  expect(toRateFacts({ isPast: false, plan, previous: december, total: january })).toEqual([
    { label: 'Savings rate so far', note: '1,000.00 of 8,500.00 PLN', value: '11.8%' },
    { label: 'Savings rate in December', note: '1,500.00 of 9,300.00 PLN', value: '16.1%' },
  ])
  expect(toRateFacts({ isPast: true, previous: toTotal('2026-11', 0, 100, 0), total: december })).toHaveLength(1)
})

test('treats a month with only a plan as not empty', () => {
  const total = toTotal('2027-02', 0, 0, 0)

  expect(isMonthEmpty({ isPast: true, total })).toBe(true)
  expect(isMonthEmpty({ isPast: false, plan, total })).toBe(false)
})

test('sorts trends by the last month and skips unused categories', () => {
  const categories = [toRow('Fuel', [9, 1]), toRow('Gifts', [0, 0]), toRow('Groceries', [1, 5])]

  expect(toTrendRows({ categories, months: [] }).map(({ categoryName }) => categoryName)).toEqual(['Groceries', 'Fuel'])
  expect(toMonthLabels(['2026-12', '2027-01'], true).map(({ long }) => long)).toEqual(['December', 'January so far'])
  expect(toMonthLabels(['2026-12'], false).map(({ long }) => long)).toEqual(['December'])
})

test('picks six months for a phone', () => {
  expect(findPhoneMonths()).toEqual({ first: 6, last: 11 })
  expect(findPhoneMonths(0)).toEqual({ first: 0, last: 5 })
  expect(findPhoneMonths(7)).toEqual({ first: 2, last: 7 })
  expect(toWholeAmount(toMoney(541230))).toBe('5,412')
})

test('names the month with the highest expenses', () => {
  const report = {
    months: [december, january],
    savingsRatePercent: 0,
    totalExpenses: toMoney(0),
    totalIncome: toMoney(0),
    totalSavings: toMoney(0),
    year: 2026,
  }

  expect(toHighestText(report)).toBe('December was the highest month, with 5,412.30 PLN.')
  expect(toHighestText({ ...report, months: [toTotal('2026-01', 100, 0, 0)] })).toBeUndefined()
})
