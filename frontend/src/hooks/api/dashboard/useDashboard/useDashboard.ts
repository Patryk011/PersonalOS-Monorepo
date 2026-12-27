import { useQuery, useQueryClient } from '@tanstack/react-query'

import { updateTask } from '@api/tasks/tasks.api'

import { usePaymentActions } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions'
import { useAlarm } from '@hooks/useAlarm/useAlarm'
import { useOptimisticSave } from '@hooks/useOptimisticSave/useOptimisticSave'

import { dashboardQuery } from './useDashboard.consts'
import type { TPriority } from './useDashboard.types'

export const useDashboard = () => {
  const queryClient = useQueryClient()
  const { data: dashboard, isLoadingError: hasFailed, refetch: retry } = useQuery(dashboardQuery)
  const { save, unsaved } = useOptimisticSave()
  const { confirmPayment, skipPayment } = usePaymentActions()

  useAlarm(dashboard?.activeSession, dashboard?.clockOffset)

  const show = (changed: TPriority) =>
    queryClient.setQueryData(
      dashboardQuery.queryKey,
      (current) =>
        current && {
          ...current,
          priorities: current.priorities.map((priority) => (priority.id === changed.id ? changed : priority)),
        },
    )

  const togglePriority = (priority: TPriority) => {
    const status = priority.status === 'DONE' ? 'OPEN' : 'DONE'
    return save({
      request: () => updateTask({ id: priority.id, status }),
      show: () => show({ ...priority, status }),
      undo: () => show(priority),
    })
  }

  return { confirmPayment, dashboard, hasFailed, retry, skipPayment, togglePriority, unsaved }
}
