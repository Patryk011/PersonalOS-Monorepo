import { useState } from 'react'

import { apiRequest } from '@services/api/apiRequest'

import type { TActiveSession } from '../useDashboard/useDashboard.types'
import { loadDashboard } from '../useDashboard/useDashboard.utils'
import { announceChange } from '../useLoad/useLoad.utils'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import type { TNewTask } from '../usePlanner/usePlanner.types'

const addTask = async (task: TNewTask) => {
  await apiRequest('post', '/api/v1/tasks', task)
  announceChange()
}

export const useQuickAdd = () => {
  const { save, unsaved } = useOptimisticSave()
  const [activeSession, setActiveSession] = useState<null | TActiveSession>(null)

  const refreshSession = () =>
    loadDashboard().then(
      (dashboard) => setActiveSession(dashboard.activeSession),
      () => setActiveSession(null),
    )

  const undoExpense = (id: string) =>
    save({
      request: async () => {
        await apiRequest('delete', '/api/v1/finance/transactions/{id}', undefined, id)
        announceChange()
      },
      show: () => undefined,
      undo: () => undefined,
    })

  return { activeSession, addTask, refreshSession, undoExpense, unsaved }
}
