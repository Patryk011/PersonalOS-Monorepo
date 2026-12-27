import { useQuery } from '@tanstack/react-query'

import { getYearlyReport } from '@api/financeReports/financeReports.api'

export const useYearReport = (year: number) => {
  const {
    data: report,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => getYearlyReport({ year }), queryKey: ['year-report', year] })

  return { hasFailed, report, retry }
}
