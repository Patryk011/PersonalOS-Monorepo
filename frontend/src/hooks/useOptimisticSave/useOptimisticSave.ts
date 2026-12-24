import { useState } from 'react'

import { useRouter } from 'next/navigation'

import { isSignedOut } from '@services/api/isSignedOut'

import type { IOptimisticSave, IUnsavedChange } from './useOptimisticSave.types'

export const useOptimisticSave = () => {
  const router = useRouter()

  const [unsaved, setUnsaved] = useState<IUnsavedChange>()

  const save = async (change: IOptimisticSave) => {
    setUnsaved(undefined)
    change.show()
    try {
      await change.request()
    } catch (error) {
      if (isSignedOut(error)) {
        router.replace('/sign-in')
        return
      }
      change.undo()
      setUnsaved({ retry: () => save(change) })
    }
  }

  return { save, unsaved }
}
