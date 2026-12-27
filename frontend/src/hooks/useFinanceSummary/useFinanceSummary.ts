import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { apiRequest } from '@services/api/apiRequest'

import { usePaymentActions } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions'

import { useLoad } from '../useLoad/useLoad'

export const useFinanceSummary = (today: Date) => {
  const loadSummary = () => apiRequest('get', '/api/v1/finance/summary', { month: toMonthKey(today) })

  const { data, hasFailed, retry, update } = useLoad(loadSummary)

  const refresh = () => loadSummary().then((next) => update(() => next), retry)

  const actions = usePaymentActions(refresh)

  return { ...actions, hasFailed, retry, summary: data }
}
