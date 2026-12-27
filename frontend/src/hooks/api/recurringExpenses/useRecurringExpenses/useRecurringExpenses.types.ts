import type { TSchemas } from '@api/api.types'

import type { IPaymentRow } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.types'

export type TRecurringExpense = TSchemas['RecurringExpenseResponse']

export type TBill = IPaymentRow<TRecurringExpense>

export interface IRecurringExpenseValues {
  categoryId: string
  dayOfMonth: number
  expectedAmountMinor: number
  name: string
}

export interface IRecurringExpenseChange extends IRecurringExpenseValues {
  id: string
}
