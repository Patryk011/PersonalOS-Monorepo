import type { TDashboard } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

import type { IPaymentDialogProps } from '@organisms/PaymentDialog/PaymentDialog.types'

export interface IDaySummaryProps extends Pick<IPaymentDialogProps, 'onConfirm' | 'onSkip'> {
  dashboard: TDashboard
}
