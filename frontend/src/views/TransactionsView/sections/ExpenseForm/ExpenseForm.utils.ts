import { readMoney } from '@utils/readMoney/readMoney'

import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'

import { expenseFormText } from './ExpenseForm.consts'
import type { TExpenseValues } from './ExpenseForm.types'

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
): TFormErrors | undefined => {
  const errors: TFormErrors = {
    ...(!(amountMinor > 0) && { amount: expenseFormText.amountError }),
    ...(!categoryId && !categoryName && { categoryName: expenseFormText.categoryError }),
    ...(date > today && { date: expenseFormText.futureError }),
    ...(!date && { date: expenseFormText.dateError }),
  }
  return Object.keys(errors).length > 0 ? errors : undefined
}
