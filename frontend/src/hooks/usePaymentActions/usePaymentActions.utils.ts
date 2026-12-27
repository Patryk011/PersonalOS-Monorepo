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
): Array<IPaymentRow<TSource>> =>
  payments
    .map((payment) => ({
      payment,
      source: sources.find(({ id }) => id === payment.sourceId),
      state: toPaymentState(payment),
    }))
    .filter(({ source, state }) => source ?? state === 'confirmed')
