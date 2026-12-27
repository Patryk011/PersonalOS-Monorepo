import { useQuery } from '@tanstack/react-query'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { loadRecords, toMeditationDays } from '@hooks/useMeditation/useMeditation.utils'

export const useMeditationHistory = (from: string, to: string) => {
  const {
    data,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => loadRecords(from, to), queryKey: ['meditation-history', from, to] })
  const { settings } = useSettings()

  return { days: data && toMeditationDays(data, settings?.timezone), hasFailed, retry }
}
