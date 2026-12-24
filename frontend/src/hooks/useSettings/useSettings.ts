import { apiRequest } from '@services/api/apiRequest'

import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import { useSession } from '../useSession/useSession'
import type { TSaveSetting } from './useSettings.types'

export const useSettings = () => {
  const session = useSession()
  const { save, unsaved } = useOptimisticSave()

  const settings = session?.data?.settings

  const show = (change: Partial<TSettings>) =>
    session?.update((current) => ({ ...current, settings: { ...current.settings, ...change } }))

  const saveSetting: TSaveSetting = (name, value) =>
    save({
      request: () => apiRequest('patch', '/api/v1/me/settings', { [name]: value }),
      show: () => show({ [name]: value }),
      undo: () => show({ [name]: settings?.[name] }),
    })

  return { saveSetting, settings, unsaved }
}
