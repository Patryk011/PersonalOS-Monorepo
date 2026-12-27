import type { TPayment } from '@hooks/usePaymentActions/usePaymentActions.types'

export interface IAwaitingBillsProps {
  bills: ReadonlyArray<TPayment>
  onConfirm: (payment: TPayment) => void
}
