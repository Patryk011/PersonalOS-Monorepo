import type { TPayment } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.types'

export interface IAwaitingBillsProps {
  bills: ReadonlyArray<TPayment>
  onConfirm: (payment: TPayment) => void
}
