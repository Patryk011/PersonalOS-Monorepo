import { readMoney } from '@utils/readMoney/readMoney'

import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'

import type { TExpenseTexts, TExpenseValues } from './ExpenseForm.types'

const readText = (data: FormData, name: string) => String(data.get(name) ?? '').trim()

export const readExpense = (data: FormData, currency: string, categoryId?: string): TExpenseValues => ({
  amountMinor: readMoney(readText(data, 'amount'), currency),
  categoryId,
  categoryName: readText(data, 'categoryName'),
  date: readText(data, 'date'),
  note: readText(data, 'note'),
})

export const validateExpense = (
  { amountMinor, categoryId, categoryName, date }: TExpenseValues,
  today: string,
  text: TExpenseTexts,
): TFormErrors | undefined => {
  const errors: TFormErrors = {
    ...(!(amountMinor > 0) && { amount: text.amountError }),
    ...(!categoryId && !categoryName && { categoryName: text.categoryError }),
    ...(date > today && { date: text.futureError }),
    ...(!date && { date: text.dateError }),
  }
  return Object.keys(errors).length > 0 ? errors : undefined
}
