import type { TPaymentState } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.types'

export interface IPaymentRowProps {
  amount: string
  note: string
  onConfirm?: () => void
  state: TPaymentState
  title: string
}
