import { useLoad } from '../useLoad/useLoad'
import { loadRecords, toMeditationDays } from '../useMeditation/useMeditation.utils'
import { useSettings } from '../useSettings/useSettings'

export const useMeditationHistory = (from: string, to: string) => {
  const { data, hasFailed, retry } = useLoad(() => loadRecords(from, to))
  const { settings } = useSettings()

  return { days: data && toMeditationDays(data, settings?.timezone), hasFailed, retry }
}
