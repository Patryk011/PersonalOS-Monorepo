import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { TDashboard } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

import type { IPlanMarkProps } from '@atoms/PlanMark/PlanMark.types'

import { daySummaryText } from './DaySummary.consts'

type TMark = Pick<IPlanMarkProps, 'children' | 'kind'>

export const toMeditationMarks = ({ evening, morning }: NonNullable<TDashboard['meditation']>): Array<TMark> =>
  [
    { name: daySummaryText.morning, slot: morning },
    { name: daySummaryText.evening, slot: evening },
  ].flatMap(({ name, slot }): Array<TMark> => {
    if (slot.actualSeconds) {
      return [{ children: `${name}, actual ${formatDuration(slot.actualSeconds)}`, kind: 'actual' }]
    }
    if (slot.status === 'SKIPPED') {
      return [{ children: `${name}, skipped`, kind: 'skipped' }]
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
