import type { TDashboard } from '@hooks/useDashboard/useDashboard.types'

import type { TPlannedPayment } from '@components/PaymentDialog/PaymentDialog.types'

export const toDueText = (daysUntilDue: number) => {
  if (daysUntilDue < 0) {
    return `Planned, ${-daysUntilDue} ${daysUntilDue === -1 ? 'day' : 'days'} late`
  }
  if (daysUntilDue === 0) {
    return 'Planned, due today'
  }
  return daysUntilDue === 1 ? 'Planned, due tomorrow' : `Planned, due in ${daysUntilDue} days`
}

export const toPlannedPayment = ({
  amount,
  dueDate,
  id,
  title,
}: NonNullable<TDashboard['nextPayment']>): TPlannedPayment => ({
  dueDate,
  id,
  plannedAmount: amount,
  sourceType: 'EXPENSE',
  title,
  yearMonth: dueDate.slice(0, 7),
})
