import { useState } from 'react'

import { useMutation, useQueryClient } from '@tanstack/react-query'

import { createTask } from '@api/tasks/tasks.api'
import { deleteTransaction } from '@api/transactions/transactions.api'

import { dashboardQuery } from '@hooks/api/dashboard/useDashboard/useDashboard.consts'
import type { TActiveSession } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'

export const useQuickAdd = () => {
  const queryClient = useQueryClient()
  const { mutateAsync: addTask } = useMutation({ mutationFn: createTask })
  const { save, unsaved } = useOptimisticSave()
  const [activeSession, setActiveSession] = useState<null | TActiveSession>(null)

  const refreshSession = () =>
    queryClient.fetchQuery({ ...dashboardQuery, staleTime: 0 }).then(
      (dashboard) => setActiveSession(dashboard.activeSession),
      () => setActiveSession(null),
    )

  const undoExpense = (id: string) => save({ request: () => deleteTransaction({ id }) })

  return { activeSession, addTask, refreshSession, undoExpense, unsaved }
}
