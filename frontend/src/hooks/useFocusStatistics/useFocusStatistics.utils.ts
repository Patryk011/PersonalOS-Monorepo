import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { apiRequest } from '@services/api/apiRequest'

import { statisticsWeeks } from './useFocusStatistics.consts'
import type { IFocusStatistics } from './useFocusStatistics.types'

export const loadFocusStatistics = async (): Promise<IFocusStatistics> => {
  const { date: today, weekFrom, weekTo } = await apiRequest('get', '/api/v1/focus/summary')
  const from = toIsoDay(addDays(new Date(`${weekFrom}T00:00`), -7 * (statisticsWeeks - 1)))
  const [days, hours] = await Promise.all([
    apiRequest('get', '/api/v1/focus/daily-stats', { from, to: weekTo }),
    apiRequest('get', '/api/v1/focus/hourly-stats', { from, to: weekTo }),
  ])
  return { days, from, hours, today }
}
