import type { TPayment } from '@hooks/usePaymentActions/usePaymentActions.types'
import type { TTransaction } from '@hooks/useTransactions/useTransactions.types'

export interface IExpectedIncomeProps {
  onConfirm: (payment: TPayment) => void
  payments: ReadonlyArray<TPayment>
  received: ReadonlyArray<TTransaction>
}
