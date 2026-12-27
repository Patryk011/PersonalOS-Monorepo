import { useQuery } from '@tanstack/react-query'

import { loadFocusStatistics } from './useFocusStatistics.utils'

export const useFocusStatistics = () => {
  const {
    data: statistics,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: loadFocusStatistics, queryKey: ['focus-statistics'] })

  return { hasFailed, retry, statistics }
}
