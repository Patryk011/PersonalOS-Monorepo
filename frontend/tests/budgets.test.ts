import { expect, test } from 'vitest'

import type { TBudget } from '@hooks/api/categories/useBudgets/useBudgets.types'

import { readBudget, validateBudget } from '@views/BudgetsView/sections/BudgetForm/BudgetForm.utils'
import { toRowText } from '@views/BudgetsView/sections/BudgetRow/BudgetRow.utils'
import { toBudgetsLead, toOverLimitNote } from '@views/BudgetsView/sections/MonthBudgets/MonthBudgets.utils'

const budget = (categoryName: string, limit: number, spent: number): TBudget => ({
  categoryId: categoryName,
  categoryName,
  limit: { amountMinor: limit, currency: 'PLN' },
  remaining: { amountMinor: limit - spent, currency: 'PLN' },
  spent: { amountMinor: spent, currency: 'PLN' },
})

const groceries = budget('Groceries', 120000, 48640)

const shopping = budget('Shopping', 40000, 43560)

const gifts = budget('Gifts', 0, 5000)

test('adds up only the categories with a limit', () => {
  expect(toBudgetsLead([groceries, shopping, gifts], 'PLN')).toEqual({
    description: 'of 1,600.00 PLN in budgets, 58%',
    title: '922.00 PLN spent',
  })
  expect(toBudgetsLead([gifts], 'PLN').description).toBe('of 0.00 PLN in budgets, 0%')
})

test.each([
  [groceries, { left: '713.60 PLN left', percent: '41%', spent: 'Spent 486.40 of 1,200.00' }],
  [shopping, { left: '35.60 PLN over the limit', percent: '109%', spent: 'Spent 435.60 of 400.00' }],
  [gifts, { left: 'No limit', spent: 'Spent 50.00' }],
])('describes a budget', (item, text) => {
  expect(toRowText(item)).toEqual(text)
})

test('explains the marks of exceeded limits', () => {
  expect(toOverLimitNote([groceries, gifts])).toBeUndefined()
  expect(toOverLimitNote([shopping])).toContain('The mark on the Shopping bar is its 400.00 PLN limit.')
  expect(toOverLimitNote([shopping, budget('Health', 100, 200), budget('Fun', 100, 200)])).toContain(
    'The marks on the Shopping, Health and Fun bars are their limits.',
  )
})

test('reads a limit and lets it be empty', () => {
  const data = new FormData()
  data.set('name', ' Gifts ')
  data.set('limit', '')

  expect(readBudget(data, 'PLN')).toEqual({ limitMinor: 0, name: 'Gifts' })
  data.set('limit', 'lots')
  expect(validateBudget(readBudget(data, 'PLN'))).toEqual({
    limit: 'Enter an amount, or leave it empty for no limit',
  })
})
