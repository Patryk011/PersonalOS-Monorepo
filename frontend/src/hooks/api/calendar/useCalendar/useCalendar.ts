import { useQuery } from '@tanstack/react-query'

import { getCalendar } from '@api/calendar/calendar.api'

export const useCalendar = (from: string, to: string) => {
  const {
    data: calendar,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => getCalendar({ from, to }), queryKey: ['calendar', from, to] })

  return { calendar, hasFailed, retry }
}
