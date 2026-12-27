import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { getFocusDailyStats, getFocusHourlyStats, getFocusSummary } from '@api/focus/focus.api'

import { statisticsWeeks } from './useFocusStatistics.consts'
import type { IFocusStatistics } from './useFocusStatistics.types'

export const loadFocusStatistics = async (): Promise<IFocusStatistics> => {
  const { date: today, weekFrom, weekTo } = await getFocusSummary()
  const from = toIsoDay(addDays(new Date(`${weekFrom}T00:00`), -7 * (statisticsWeeks - 1)))
  const [days, hours] = await Promise.all([
    getFocusDailyStats({ from, to: weekTo }),
    getFocusHourlyStats({ from, to: weekTo }),
  ])
  return { days, from, hours, today }
}
