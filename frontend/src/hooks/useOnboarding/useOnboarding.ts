import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import type { TSchemas } from '@api/api.types'
import { getFocusTargets } from '@api/focus/focus.api'
import { updateMe, updateSettings } from '@api/me/me.api'

import { saveTargets } from '@hooks/api/focusProgression/useFocusProgression/useFocusProgression.utils'

import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import { useSession } from '../useSession/useSession'
import type { IDayValues, IFocusValues } from './useOnboarding.types'
import { saveMoney as saveMoneyValues, saveNormalDay } from './useOnboarding.utils'

export const useOnboarding = () => {
  const router = useRouter()
  const { save, unsaved } = useOptimisticSave()
  const session = useSession()

  const saveSettings = async (change: TSchemas['UpdateSettingsRequest']) => {
    const settings = await updateSettings(change)
    session?.update((current) => ({ ...current, settings }))
  }

  const { mutateAsync: saveAreas } = useMutation({
    mutationFn: (enabledModules: Array<TAppModule>) => saveSettings({ enabledModules }),
  })
  const { mutateAsync: saveDay } = useMutation({
    mutationFn: async (day: IDayValues) => {
      await saveSettings({ dayEndTime: day.dayEndTime, dayStartTime: day.dayStartTime })
      if (day.lunchStartTime) {
        await saveNormalDay(day)
      }
    },
  })

  const { mutateAsync: saveFocus } = useMutation({
    mutationFn: async ({ focusBreakSeconds, focusWorkSeconds, sessions }: IFocusValues) => {
      const daySeconds = sessions * focusWorkSeconds
      await saveSettings({ focusBreakSeconds, focusWorkSeconds })
      const targets = await getFocusTargets()
      await saveTargets({
        ...targets,
        fridaySeconds: daySeconds,
        mondaySeconds: daySeconds,
        saturdaySeconds: daySeconds,
        sundaySeconds: daySeconds,
        thursdaySeconds: daySeconds,
        tuesdaySeconds: daySeconds,
        wednesdaySeconds: daySeconds,
      })
    },
  })
  const { mutateAsync: saveMoney } = useMutation({ mutationFn: saveMoneyValues })

  const completeSetup = async () => {
    const profile = await updateMe({ onboardingCompleted: true })
    session?.update((current) => ({ ...current, profile }))
    router.replace('/dashboard')
  }

  const { mutateAsync: finishSetup } = useMutation({ mutationFn: completeSetup })

  const skipSetup = () => save({ request: completeSetup })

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
