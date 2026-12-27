import type { TSchemas } from '@services/api/api.types'

import type { TPayment, TPaymentState } from '../usePaymentActions/usePaymentActions.types'
import type { TMoney } from '../useTransactions/useTransactions.types'

export type TRecurringExpense = TSchemas['RecurringExpenseResponse']

export interface IBill {
  amount: TMoney
  payment: TPayment
  source?: TRecurringExpense
  state: TPaymentState
}

export interface IRecurringExpenseValues {
  categoryId: string
  dayOfMonth: number
  expectedAmountMinor: number
  name: string
}
