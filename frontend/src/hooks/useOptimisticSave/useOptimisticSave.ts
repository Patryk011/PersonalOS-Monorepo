import { useState } from 'react'

import { useMutation, useQueryClient } from '@tanstack/react-query'

import { isSignedOut } from '@api/queryClient/queryClient.utils'

import type { IOptimisticSave, IUnsavedChange } from './useOptimisticSave.types'

export const useOptimisticSave = (scopeId?: string) => {
  const queryClient = useQueryClient()
  const [unsaved, setUnsaved] = useState<IUnsavedChange>()

  const { mutateAsync } = useMutation({
    mutationFn: ({ request }: IOptimisticSave) => request(),
    onError: (error, change) => {
      if (isSignedOut(error)) {
        return
      }
      change.undo?.()
      setUnsaved({ retry: () => save(change) })
    },
    onSuccess: (_, { onSaved }) => onSaved?.(),
    scope: scopeId ? { id: scopeId } : undefined,
  })

  const save = async (change: IOptimisticSave) => {
    setUnsaved(undefined)
    // An answer that is already on its way would overwrite this change on the screen.
    queryClient.cancelQueries({ predicate: ({ state }) => state.data !== undefined })
    change.show?.()
    await mutateAsync(change).catch(() => undefined)
  }

  return { save, unsaved }
}
