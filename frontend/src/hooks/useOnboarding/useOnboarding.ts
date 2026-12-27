import { useRouter } from 'next/navigation'

import type { TSchemas } from '@api/api.types'
import { updateMe } from '@api/me/me.api'

import { apiRequest } from '@services/api/apiRequest'

import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import { saveFocusTargets } from '../useFocusProgression/useFocusProgression.utils'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import { useSession } from '../useSession/useSession'
import type { IDayValues, IFocusValues } from './useOnboarding.types'
import { saveMoney, saveNormalDay } from './useOnboarding.utils'

export const useOnboarding = () => {
  const router = useRouter()
  const { save, unsaved } = useOptimisticSave()
  const session = useSession()

  const saveSettings = async (change: TSchemas['UpdateSettingsRequest']) => {
    const settings = await apiRequest('patch', '/api/v1/me/settings', change)
    session?.update((current) => ({ ...current, settings }))
  }

  const saveAreas = (enabledModules: Array<TAppModule>) => saveSettings({ enabledModules })

  const saveDay = async (day: IDayValues) => {
    await saveSettings({ dayEndTime: day.dayEndTime, dayStartTime: day.dayStartTime })
    if (day.lunchStartTime) {
      await saveNormalDay(day)
    }
  }

  const saveFocus = async ({ focusBreakSeconds, focusWorkSeconds, sessions }: IFocusValues) => {
    const daySeconds = sessions * focusWorkSeconds
    await saveSettings({ focusBreakSeconds, focusWorkSeconds })
    const targets = await apiRequest('get', '/api/v1/focus/targets')
    await saveFocusTargets({
      ...targets,
      fridaySeconds: daySeconds,
      mondaySeconds: daySeconds,
      saturdaySeconds: daySeconds,
      sundaySeconds: daySeconds,
      thursdaySeconds: daySeconds,
      tuesdaySeconds: daySeconds,
      wednesdaySeconds: daySeconds,
    })
  }

  const finishSetup = async () => {
    const profile = await updateMe({ onboardingCompleted: true })
    session?.update((current) => ({ ...current, profile }))
    router.replace('/dashboard')
  }

  const skipSetup = () => save({ request: finishSetup, show: () => undefined, undo: () => undefined })

  return {
    finishSetup,
    hasFailed: session?.hasFailed,
    retry: session?.retry,
    saveAreas,
    saveDay,
    saveFocus,
    saveMoney,
    settings: session?.data?.settings,
    skipSetup,
    unsaved,
  }
}
