import { apiRequest } from '@services/api/apiRequest'

import { stateLabels } from './useTrainingCalendar.consts'
import type { ITrainingCalendar, TTrainingWeek } from './useTrainingCalendar.types'

export const loadTrainingCalendar = async (weekStarts: ReadonlyArray<string>): Promise<ITrainingCalendar> => {
  const [exercises, plan, ...weeks] = await Promise.all([
    apiRequest('get', '/api/v1/fitness/exercises'),
    apiRequest('get', '/api/v1/fitness/weekly-plan'),
    ...weekStarts.map((date) => apiRequest('get', '/api/v1/fitness/summary', { date })),
  ])
  return { exercises, plan, weeks }
}

export const countWorkouts = (schedule: TTrainingWeek['weekSchedule']) => ({
  done: schedule.filter(({ summary }) => summary.status === 'DONE').length,
  recovery: schedule.filter(({ summary }) => !summary.workoutTitle).length,
  workouts: schedule.filter(({ summary }) => summary.workoutTitle).length,
})

export const toDayState = (
  { status }: Pick<TTrainingWeek['weekSchedule'][number]['summary'], 'status'>,
  isPast: boolean,
) => {
  if (status === 'DONE') {
    return { kind: 'actual', label: stateLabels.done } as const
  }
  if (status === 'RUNNING') {
    return { kind: 'planned', label: stateLabels.running } as const
  }
  return isPast
    ? ({ kind: 'skipped', label: stateLabels.notDone } as const)
    : ({ kind: 'planned', label: stateLabels.planned } as const)
}
