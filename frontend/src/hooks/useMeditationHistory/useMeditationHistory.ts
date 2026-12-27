import { useSettings } from '@hooks/api/me/useSettings/useSettings'

import { useLoad } from '../useLoad/useLoad'
import { loadRecords, toMeditationDays } from '../useMeditation/useMeditation.utils'

export const useMeditationHistory = (from: string, to: string) => {
  const { data, hasFailed, retry } = useLoad(() => loadRecords(from, to))
  const { settings } = useSettings()

  return { days: data && toMeditationDays(data, settings?.timezone), hasFailed, retry }
}
