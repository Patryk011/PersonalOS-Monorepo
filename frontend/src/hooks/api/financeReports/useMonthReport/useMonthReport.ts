import { useQuery } from '@tanstack/react-query'

import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { loadMonthReport } from './useMonthReport.utils'

export const useMonthReport = (day: Date, isPast: boolean) => {
  const {
    data: report,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({
    queryFn: () => loadMonthReport(day, isPast),
    queryKey: ['month-report', toMonthKey(day), isPast],
  })

  return { hasFailed, report, retry }
}
