import { useState } from 'react'

import { useRouter } from 'next/navigation'

import { apiRequest } from '@services/api/apiRequest'
import { isSignedOut } from '@services/api/isSignedOut'

import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

import { useSession } from '../useSession/useSession'
import type { IUnsavedSetting, TSaveSetting } from './useSettings.types'

export const useSettings = () => {
  const router = useRouter()
  const session = useSession()

  const [unsaved, setUnsaved] = useState<IUnsavedSetting>()

  const settings = session?.data?.settings

  const show = (change: Partial<TSettings>) =>
    session?.update((current) => ({ ...current, settings: { ...current.settings, ...change } }))

  const saveSetting: TSaveSetting = async (name, value) => {
    const change = { [name]: value }
    setUnsaved(undefined)
    show(change)
    try {
      await apiRequest('patch', '/api/v1/me/settings', change)
    } catch (error) {
      if (isSignedOut(error)) {
        router.replace('/sign-in')
        return
      }
      show({ [name]: settings?.[name] })
      setUnsaved({ retry: () => saveSetting(name, value) })
    }
  }

  return { saveSetting, settings, unsaved }
}
