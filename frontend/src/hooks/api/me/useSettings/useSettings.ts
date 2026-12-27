import { updateSettings } from '@api/me/me.api'

import { useOptimisticSave } from '@hooks/useOptimisticSave/useOptimisticSave'
import { useSession } from '@hooks/useSession/useSession'

import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

import type { TSaveSetting } from './useSettings.types'

export const useSettings = () => {
  const session = useSession()
  const { save, unsaved } = useOptimisticSave()

  const settings = session?.data?.settings

  const show = (change: Partial<TSettings>) =>
    session?.update((current) => ({ ...current, settings: { ...current.settings, ...change } }))

  const saveSetting: TSaveSetting = (name, value) =>
    save({
      request: () => updateSettings({ [name]: value }),
      show: () => show({ [name]: value }),
      undo: () => show({ [name]: settings?.[name] }),
    })

  return { saveSetting, settings, unsaved }
}
