import type { TTransaction } from '../useTransactions/useTransactions.types'
import type { IPaymentRow, TPayment, TPaymentState } from './usePaymentActions.types'

export const toPaymentState = ({ confirmedTransactionId, status }: TPayment): TPaymentState => {
  if (status === 'SKIPPED') {
    return 'skipped'
  }
  return status === 'CONFIRMED' && confirmedTransactionId ? 'confirmed' : 'planned'
}

export const toPaymentRows = <TSource extends { id: string }>(
  payments: ReadonlyArray<TPayment>,
  sources: ReadonlyArray<TSource>,
  transactions: ReadonlyArray<TTransaction>,
): Array<IPaymentRow<TSource>> =>
  payments
    .map((payment) => ({
      paid: transactions.find(({ id }) => id === payment.confirmedTransactionId),
      payment,
      source: sources.find(({ id }) => id === payment.sourceId),
      state: toPaymentState(payment),
    }))
    .filter(({ source, state }) => source ?? state === 'confirmed')
