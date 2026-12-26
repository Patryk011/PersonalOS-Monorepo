import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'

export const useCalendar = (from: string, to: string) => {
  const { data, hasFailed, retry } = useLoad(() => apiRequest('get', '/api/v1/calendar', { from, to }))

  return { calendar: data, hasFailed, retry }
}
