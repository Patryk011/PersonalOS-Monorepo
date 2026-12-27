import type { TPayment } from '@hooks/usePaymentActions/usePaymentActions.types'

export interface IExpectedIncomeProps {
  onConfirm: (payment: TPayment) => void
  payments: ReadonlyArray<TPayment>
}
