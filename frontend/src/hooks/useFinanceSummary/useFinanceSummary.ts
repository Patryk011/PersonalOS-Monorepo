import { findMonthStart } from '@utils/findMonthStart/findMonthStart'
import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import { usePaymentActions } from '../usePaymentActions/usePaymentActions'

const loadReceived = (day: Date) =>
  apiRequest('get', '/api/v1/finance/transactions', { month: toMonthKey(day), type: 'INCOME' })

export const useFinanceSummary = (today: Date) => {
  const loadSummary = async () => {
    const [summary, received, receivedEarlier] = await Promise.all([
      apiRequest('get', '/api/v1/finance/summary', { month: toMonthKey(today) }),
      loadReceived(today),
      loadReceived(findMonthStart(today, -1)),
    ])
    return { received: [...received, ...receivedEarlier], summary }
  }

  const { data, hasFailed, retry, update } = useLoad(loadSummary)

  const refresh = () => loadSummary().then((next) => update(() => next), retry)

  const actions = usePaymentActions(refresh)

  return { ...data, ...actions, hasFailed, retry }
}
