import type { TPaymentState } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.types'

import type { IPlanMarkProps } from '@atoms/PlanMark/PlanMark.types'

export const billLedgerText = {
  amount: 'Amount',
  bill: 'Bill',
  confirm: 'Confirm',
  due: 'Due',
}

export const billMarks: Record<TPaymentState, { kind: IPlanMarkProps['kind']; label: string }> = {
  confirmed: { kind: 'actual', label: 'Confirmed' },
  planned: { kind: 'planned', label: 'Planned' },
  skipped: { kind: 'skipped', label: 'Skipped' },
}
