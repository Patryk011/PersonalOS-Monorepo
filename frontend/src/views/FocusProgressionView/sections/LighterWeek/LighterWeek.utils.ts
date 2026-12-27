import { addDays } from '@utils/addDays/addDays'
import { formatDayRange } from '@utils/formatDayRange/formatDayRange'
import { formatDuration } from '@utils/formatDuration/formatDuration'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { weeksAhead } from './LighterWeek.consts'
import type { ILighterWeekProps } from './LighterWeek.types'

const toWeekRange = (from: Date) => formatDayRange(from, addDays(from, 6), 'long')

export const toDeloadText = ({ days, deloadWeek }: Pick<ILighterWeekProps, 'days' | 'deloadWeek'>) => {
  const { scheduled, targetSeconds, weekStart } = deloadWeek
  const usual = days.reduce((sum, { seconds }) => sum + seconds, 0)
  const week = `${toWeekRange(new Date(`${weekStart}T00:00`))} is ${scheduled ? 'planned' : 'suggested'} as a deload week`
  return `${week}: ${formatDuration(targetSeconds)}, ${Math.round((targetSeconds / (usual || 1)) * 100)}% of your usual target.`
}

export const toWeekOptions = (thisWeek: Date) =>
  Array.from({ length: weeksAhead }, (_, index) => addDays(thisWeek, 7 * index)).map((from) => ({
    label: toWeekRange(from),
    value: toIsoDay(from),
  }))
