import { useQuery } from '@tanstack/react-query'

import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { getFinanceSummary } from '@api/financeReports/financeReports.api'

import { usePaymentActions } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions'

export const useFinanceSummary = (today: Date) => {
  const month = toMonthKey(today)
  const {
    data: summary,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => getFinanceSummary({ month }), queryKey: ['finance-summary', month] })
  const actions = usePaymentActions()

  return { ...actions, hasFailed, retry, summary }
}
