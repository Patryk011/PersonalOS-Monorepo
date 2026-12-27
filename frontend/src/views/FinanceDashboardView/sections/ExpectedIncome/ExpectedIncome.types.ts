import type { TPayment } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.types'

export interface IExpectedIncomeProps {
  onConfirm: (payment: TPayment) => void
  payments: ReadonlyArray<TPayment>
}
