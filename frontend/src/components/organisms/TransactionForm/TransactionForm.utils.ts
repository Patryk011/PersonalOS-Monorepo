import { readMoney } from '@utils/readMoney/readMoney'

import type { TTransactionValues } from '@hooks/api/transactions/useTransactions/useTransactions.types'
import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'

import type { transactionFormMessages } from './TransactionForm.messages'
import type { ITransactionValues } from './TransactionForm.types'

const readText = (data: FormData, name: string) => String(data.get(name) ?? '').trim()

export const readTransaction = (data: FormData, currency: string): ITransactionValues => ({
  amountMinor: readMoney(readText(data, 'amount'), currency),
  categoryId: readText(data, 'category'),
  date: readText(data, 'date'),
  title: readText(data, 'title'),
})

export const validateTransaction = (
  { amountMinor, date, title }: ITransactionValues,
  today: string,
  messages: typeof transactionFormMessages,
): TFormErrors | undefined => {
  const errors: TFormErrors = {
    ...(!title && { title: messages.nameError }),
    ...(!(amountMinor > 0) && { amount: messages.amountError }),
    ...(date > today && { date: messages.futureError }),
    ...(!date && { date: messages.dateError }),
  }
  return Object.keys(errors).length > 0 ? errors : undefined
}

export const toTransactionChange = (
  { categoryId, ...values }: ITransactionValues,
  isIncome: boolean,
): TTransactionValues => ({
  ...values,
  ...(!isIncome && (categoryId ? { categoryId } : { clearCategory: true })),
})
