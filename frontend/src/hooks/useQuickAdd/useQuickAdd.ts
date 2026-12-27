import { useState } from 'react'

import { useMutation, useQueryClient } from '@tanstack/react-query'

import { createTask } from '@api/tasks/tasks.api'

import { apiRequest } from '@services/api/apiRequest'

import { dashboardQuery } from '@hooks/api/dashboard/useDashboard/useDashboard.consts'
import type { TActiveSession } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

import { announceChange } from '../useLoad/useLoad.utils'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'

export const useQuickAdd = () => {
  const queryClient = useQueryClient()
  const { mutateAsync: addTask } = useMutation({ mutationFn: createTask, onSuccess: announceChange })
  const { save, unsaved } = useOptimisticSave()
  const [activeSession, setActiveSession] = useState<null | TActiveSession>(null)

  const refreshSession = () =>
    queryClient.fetchQuery({ ...dashboardQuery, staleTime: 0 }).then(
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
