import { useMutation } from '@tanstack/react-query'

import {
  confirmPlannedPayment,
  reopenPlannedPayment,
  skipPlannedPayment,
} from '@api/plannedPayments/plannedPayments.api'

// TODO: remove the refresh when the finance hooks use queries.
export const usePaymentActions = (refresh?: () => Promise<void>) => {
  const { mutateAsync: confirmPayment } = useMutation({ mutationFn: confirmPlannedPayment, onSuccess: refresh })
  const { mutateAsync: reopenPayment } = useMutation({ mutationFn: reopenPlannedPayment, onSuccess: refresh })
  const { mutateAsync: skipPayment } = useMutation({ mutationFn: skipPlannedPayment, onSuccess: refresh })

  return { confirmPayment, reopenPayment, skipPayment }
}
