import { apiRequest } from '@services/api/apiRequest'

import type { ITrainingCalendar } from './useTrainingCalendar.types'

export const loadTrainingCalendar = async (weekStarts: ReadonlyArray<string>): Promise<ITrainingCalendar> => {
  const [plan, ...weeks] = await Promise.all([
    apiRequest('get', '/api/v1/fitness/weekly-plan'),
    ...weekStarts.map((date) => apiRequest('get', '/api/v1/fitness/summary', { date })),
  ])
  return { plan, weeks }
}
