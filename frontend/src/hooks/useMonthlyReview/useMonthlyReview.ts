import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'

const loadLastMonth = () => apiRequest('get', '/api/v1/monthly-reviews')

export const useMonthlyReview = () => {
  const { data, hasFailed, retry } = useLoad(loadLastMonth)

  return { hasFailed, retry, review: data }
}
