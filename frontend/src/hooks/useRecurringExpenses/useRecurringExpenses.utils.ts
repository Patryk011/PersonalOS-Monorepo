import type { TPayment } from '../usePaymentActions/usePaymentActions.types'
import { findPaid, toPaymentState } from '../usePaymentActions/usePaymentActions.utils'
import type { TTransaction } from '../useTransactions/useTransactions.types'
import type { IBill, TRecurringExpense } from './useRecurringExpenses.types'

export const toBills = (
  payments: ReadonlyArray<TPayment>,
  sources: ReadonlyArray<TRecurringExpense>,
  transactions: ReadonlyArray<TTransaction>,
): Array<IBill> =>
  payments
    .filter(({ sourceType }) => sourceType === 'EXPENSE')
    .map((payment) => ({
      amount: findPaid(payment, transactions)?.amount ?? payment.plannedAmount,
      payment,
      source: sources.find(({ id }) => id === payment.sourceId),
      state: toPaymentState(payment),
    }))
    .filter(({ source, state }) => source ?? state === 'confirmed')
