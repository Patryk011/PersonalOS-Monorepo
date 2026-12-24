import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import type { TPriority } from './useDashboard.types'
import { loadDashboard } from './useDashboard.utils'

export const useDashboard = () => {
  const { data, hasFailed, retry, update } = useLoad(loadDashboard)
  const { save, unsaved } = useOptimisticSave()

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

  return { dashboard: data, hasFailed, retry, togglePriority, unsaved }
}
