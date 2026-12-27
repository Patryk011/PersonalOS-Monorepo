import { expect, test } from 'vitest'

import { formatAmount } from '@utils/formatAmount/formatAmount'
import { readMoney } from '@utils/readMoney/readMoney'
import { toAmountText } from '@utils/toAmountText/toAmountText'
import { toMonthName } from '@utils/toMonthName/toMonthName'

import type { IEntry, TTransaction } from '@hooks/api/transactions/useTransactions/useTransactions.types'
import {
  findCategory,
  toEntries,
  toRecentCategories,
} from '@hooks/api/transactions/useTransactions/useTransactions.utils'

import { expenseFormMessages } from '@organisms/ExpenseForm/ExpenseForm.messages'
import { validateExpense } from '@organisms/ExpenseForm/ExpenseForm.utils'
import { transactionFormMessages } from '@organisms/TransactionForm/TransactionForm.messages'
import { toTransactionChange, validateTransaction } from '@organisms/TransactionForm/TransactionForm.utils'

import { readFilters, toMonthOptions } from '@views/TransactionsView/sections/FilterForm/FilterForm.utils'
import {
  filterEntries,
  toCountText,
  toFilterChips,
} from '@views/TransactionsView/sections/TransactionJournal/TransactionJournal.utils'
import {
  groupByDay,
  toAmountLabel,
  toDayTitle,
} from '@views/TransactionsView/sections/TransactionLedger/TransactionLedger.utils'

const today = new Date('2027-01-13T00:00')

const toMoney = (amountMinor: number) => ({ amountMinor, currency: 'PLN' })

const transaction = (values: Partial<TTransaction> = {}): TTransaction => ({
  amount: toMoney(3840),
  categoryId: 'groceries',
  categoryName: 'Groceries',
  date: '2027-01-13',
  id: 'bakery',
  note: null,
  recurring: false,
  title: 'Bakery and fruit',
  type: 'EXPENSE',
  ...values,
})

const categories = ['alcohol', 'groceries', 'transport'].map((id) => ({
  id,
  name: `${id[0]?.toUpperCase()}${id.slice(1)}`,
}))

const goal = {
  contributions: [
    { amount: toMoney(100000), confirmed: true, date: '2027-01-08', goalId: 'fund', id: 'saved', note: null },
    { amount: toMoney(100000), confirmed: false, date: '2027-01-20', goalId: 'fund', id: 'planned', note: null },
    { amount: toMoney(100000), confirmed: true, date: '2026-12-10', goalId: 'fund', id: 'earlier', note: null },
  ],
  id: 'fund',
  monthlyPlan: toMoney(100000),
  name: 'Emergency fund',
  savedAmount: toMoney(200000),
  targetAmount: toMoney(2000000),
  targetDate: null,
}

const salary = transaction({
  amount: toMoney(850000),
  categoryId: null,
  categoryName: null,
  date: '2027-01-08',
  id: 'salary',
  title: 'Salary',
  type: 'INCOME',
})

const entries: ReadonlyArray<IEntry> = toEntries([transaction(), salary], [goal], '2027-01')

const expense = { amountMinor: 3840, categoryId: 'groceries', categoryName: '', date: '2027-01-13', note: '' }

const findIds = (filters: Parameters<typeof filterEntries>[1]) => filterEntries(entries, filters).map(({ id }) => id)

test.each([
  ['38.40', 'PLN', 3840],
  ['38,4', 'PLN', 3840],
  ['1 500,00', 'PLN', 150000],
  ['1,500.00', 'PLN', 150000],
  ['12,345', 'PLN', 1234500],
  ['0.29', 'PLN', 29],
  ['500', 'JPY', 500],
  ['5.5', 'JPY', Number.NaN],
  ['38.405', 'PLN', Number.NaN],
  ['-5', 'PLN', Number.NaN],
  ['', 'PLN', Number.NaN],
  ['99999999999999999', 'PLN', Number.NaN],
])('reads %j %s as %d minor units', (text, currency, amountMinor) => {
  expect(readMoney(text, currency)).toBe(amountMinor)
})

test('writes amounts for reading and for editing', () => {
  expect(formatAmount(850000, 'PLN')).toBe('8,500.00')
  expect(toAmountText(850000, 'PLN')).toBe('8500.00')
  expect(toAmountText(500, 'JPY')).toBe('500')
})

test('names the year only when it is not this year', () => {
  expect(toMonthName('2027-01', today)).toBe('January')
  expect(toMonthName('2026-12', today)).toBe('December 2026')
})

test('lists transactions with the savings confirmed this month, latest first', () => {
  expect(entries.map(({ category, id, kind }) => [id, category, kind])).toEqual([
    ['bakery', 'Groceries', 'expense'],
    ['salary', 'Income', 'income'],
    ['saved', 'Savings', 'savings'],
  ])
  expect(entries.map(toAmountLabel)).toEqual(['38.40 PLN', '+8,500.00 PLN', '1,000.00 PLN'])
})

test('names an expense without a category', () => {
  const uncategorised = transaction({ categoryId: null, categoryName: null })
  const list = toEntries([{ ...uncategorised, recurring: true }, uncategorised], [], '2027-01')

  expect(list.map(({ category }) => category)).toEqual(['Recurring', 'No category'])
})

test('puts recently used categories first and finds one by its name', () => {
  const used = [transaction({ categoryId: 'transport' }), transaction()]

  expect(toRecentCategories(categories, used).map(({ id }) => id)).toEqual(['transport', 'groceries', 'alcohol'])
  expect(findCategory(categories, { categoryName: 'GROCERIES' })?.id).toBe('groceries')
  expect(findCategory(categories, { categoryId: 'alcohol', categoryName: '' })?.id).toBe('alcohol')
  expect(findCategory(categories, { categoryName: 'Health' })).toBeUndefined()
})

test('filters by category, type and words', () => {
  expect(findIds({ categoryId: 'groceries' })).toEqual(['bakery'])
  expect(findIds({ kind: 'savings' })).toEqual(['saved'])
  expect(findIds({ query: ' SAL ' })).toEqual(['salary'])
  expect(findIds({})).toHaveLength(3)
})

test('counts what is shown and adds up a single type', () => {
  expect(toCountText(entries, { filters: {}, place: 'January' })).toBe('3 transactions in January')
  expect(toCountText(entries.slice(0, 1), { filters: { categoryId: 'groceries' }, place: 'Groceries' })).toBe(
    '1 transaction in Groceries, 38.40 PLN',
  )
  expect(toCountText(entries, { filters: { query: 'a' }, place: 'January' })).toBe('3 transactions in January')
})

test('names the active filters', () => {
  expect(toFilterChips({ categoryId: 'groceries', kind: 'expense', month: '2026-12' }, categories, today)).toEqual([
    { label: 'December 2026', name: 'month' },
    { label: 'Expenses', name: 'kind' },
    { label: 'Groceries', name: 'categoryId' },
  ])
})

test('reads the filters and leaves out the current month', () => {
  const data = new FormData()
  data.set('month', '2027-01')
  data.set('kind', 'income')
  data.set('category', '')

  expect(readFilters(data, today)).toEqual({ categoryId: undefined, kind: 'income', month: undefined })
  expect(toMonthOptions(today)[1]).toEqual({ label: 'December 2026', value: '2026-12' })
})

test('groups by day and names today', () => {
  expect(groupByDay(entries).map((day) => day.entries.length)).toEqual([1, 2])
  expect(toDayTitle('2027-01-13', '2027-01-13')).toBe('Wed, 13 January, today')
  expect(toDayTitle('2027-01-12', '2027-01-13')).toBe('Tue, 12 January')
})

test('checks a new expense', () => {
  expect(validateExpense(expense, '2027-01-13', expenseFormMessages)).toBeUndefined()
  expect(
    Object.keys(
      validateExpense(
        { ...expense, amountMinor: 0, categoryId: undefined, date: '2027-01-14' },
        '2027-01-13',
        expenseFormMessages,
      ) ?? {},
    ),
  ).toEqual(['amount', 'categoryName', 'date'])
})

test('checks an edited transaction and clears its category', () => {
  const values = { amountMinor: 3840, categoryId: '', date: '2027-01-13', title: 'Bakery' }

  expect(validateTransaction(values, '2027-01-13', transactionFormMessages)).toBeUndefined()
  expect(
    validateTransaction({ ...values, amountMinor: Number.NaN, title: '' }, '2027-01-13', transactionFormMessages),
  ).toEqual({ amount: 'Enter an amount above 0', title: 'Enter a name' })
  expect(toTransactionChange(values, false)).toEqual({
    amountMinor: 3840,
    clearCategory: true,
    date: '2027-01-13',
    title: 'Bakery',
  })
  expect(toTransactionChange(values, true)).not.toHaveProperty('clearCategory')
})
