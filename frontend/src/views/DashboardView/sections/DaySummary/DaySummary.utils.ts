import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { TDashboard } from '@hooks/useDashboard/useDashboard.types'

import type { IPlanMarkProps } from '@ui/PlanMark/PlanMark.types'

import { daySummaryText } from './DaySummary.consts'

type TMark = Pick<IPlanMarkProps, 'children' | 'kind'>

export const toDueText = (daysUntilDue: number) => {
  if (daysUntilDue < 0) {
    return `Planned, ${-daysUntilDue} ${daysUntilDue === -1 ? 'day' : 'days'} late`
  }
  if (daysUntilDue === 0) {
    return 'Planned, due today'
  }
  return daysUntilDue === 1 ? 'Planned, due tomorrow' : `Planned, due in ${daysUntilDue} days`
}

export const toMeditationMarks = ({ evening, morning }: NonNullable<TDashboard['meditation']>): Array<TMark> =>
  [
    { name: daySummaryText.morning, slot: morning },
    { name: daySummaryText.evening, slot: evening },
  ].flatMap(({ name, slot }): Array<TMark> => {
    if (slot.actualSeconds) {
      return [{ children: `${name}, actual ${formatDuration(slot.actualSeconds)}`, kind: 'actual' }]
    }
    return slot.plannedTime ? [{ children: `${name}, planned ${slot.plannedTime}`, kind: 'planned' }] : []
  })

export const toWorkoutMark = ({ plannedTime, status }: NonNullable<TDashboard['fitness']>): TMark => {
  if (status === 'DONE') {
    return { children: daySummaryText.done, kind: 'actual' }
  }
  if (status === 'SKIPPED') {
    return { children: daySummaryText.skipped, kind: 'planned' }
  }
  return { children: [daySummaryText.planned, plannedTime].filter(Boolean).join(' '), kind: 'planned' }
}
