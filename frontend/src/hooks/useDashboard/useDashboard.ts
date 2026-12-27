import { apiRequest } from '@services/api/apiRequest'

import { useAlarm } from '../useAlarm/useAlarm'
import { useLoad } from '../useLoad/useLoad'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import { usePaymentActions } from '../usePaymentActions/usePaymentActions'
import type { TPriority } from './useDashboard.types'
import { loadDashboard } from './useDashboard.utils'

export const useDashboard = () => {
  const { data, hasFailed, retry, update } = useLoad(loadDashboard)
  const { save, unsaved } = useOptimisticSave()

  useAlarm(data?.activeSession, data?.clockOffset)

  const refresh = () => loadDashboard().then((dashboard) => update(() => dashboard), retry)

  const actions = usePaymentActions(refresh)

  const show = (changed: TPriority) =>
    update((dashboard) => ({
      ...dashboard,
      priorities: dashboard.priorities.map((priority) => (priority.id === changed.id ? changed : priority)),
    }))

  const togglePriority = (priority: TPriority) => {
    const status = priority.status === 'DONE' ? 'OPEN' : 'DONE'
    return save({
      request: () => apiRequest('patch', '/api/v1/tasks/{id}', { status }, priority.id),
      show: () => show({ ...priority, status }),
      undo: () => show(priority),
    })
  }

  return { ...actions, dashboard: data, hasFailed, refresh, retry, togglePriority, unsaved }
}
