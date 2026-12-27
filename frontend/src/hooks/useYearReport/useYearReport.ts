import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'

export const useYearReport = (year: number) => {
  const { data, hasFailed, retry } = useLoad(() => apiRequest('get', '/api/v1/finance/reports/yearly', { year: year }))

  return { hasFailed, report: data, retry }
}
