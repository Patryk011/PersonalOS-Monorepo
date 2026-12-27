import type { TTransaction } from '../useTransactions/useTransactions.types'
import type { TPayment, TPaymentState } from './usePaymentActions.types'

export const toPaymentState = ({ confirmedTransactionId, status }: TPayment): TPaymentState => {
  if (status === 'SKIPPED') {
    return 'skipped'
  }
  return status === 'CONFIRMED' && confirmedTransactionId ? 'confirmed' : 'planned'
}

export const findPaid = (payment: TPayment, transactions: ReadonlyArray<TTransaction>) =>
  transactions.find(({ id }) => id === payment.confirmedTransactionId)
