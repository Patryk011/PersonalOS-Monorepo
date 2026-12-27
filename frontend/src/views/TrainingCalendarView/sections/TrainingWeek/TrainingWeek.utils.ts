import { formatDayRange } from '@utils/formatDayRange/formatDayRange'

import type { TTrainingWeek } from '@hooks/useTrainingCalendar/useTrainingCalendar.types'

import type { IPlanMarkProps } from '@ui/PlanMark/PlanMark.types'

import { trainingWeekText } from './TrainingWeek.consts'

type TSummary = TTrainingWeek['weekSchedule'][number]['summary']

export const countWorkouts = (schedule: TTrainingWeek['weekSchedule']) => ({
  done: schedule.filter(({ summary }) => summary.status === 'DONE').length,
  recovery: schedule.filter(({ summary }) => !summary.workoutTitle).length,
  workouts: schedule.filter(({ summary }) => summary.workoutTitle).length,
})

export const toWeekHeading = (
  { deloadWeek, weekFrom, weekTo }: Pick<TTrainingWeek, 'deloadWeek' | 'weekFrom' | 'weekTo'>,
  today: string,
) =>
  [
    formatDayRange(new Date(`${weekFrom}T00:00`), new Date(`${weekTo}T00:00`), 'long'),
    weekFrom <= today && today <= weekTo && 'this week',
    deloadWeek && 'deload week',
  ]
    .filter(Boolean)
    .join(', ')

export const toWeekNote = ({
  deloadWeek,
  weekLoadPercent,
  weekSchedule,
}: Pick<TTrainingWeek, 'deloadWeek' | 'weekLoadPercent' | 'weekSchedule'>) => {
  const { recovery, workouts } = countWorkouts(weekSchedule)
  const workoutText = `${workouts} ${workouts === 1 ? 'workout' : 'workouts'}`
  return deloadWeek
    ? `Same ${workoutText} with about ${weekLoadPercent}% of the usual weight. You still train.`
    : `${workoutText}, ${recovery} recovery ${recovery === 1 ? 'day' : 'days'}`
}

export const toDayMark = (
  { status }: Pick<TSummary, 'status'>,
  isPast: boolean,
): Pick<IPlanMarkProps, 'children' | 'kind'> => {
  if (status === 'DONE') {
    return { children: trainingWeekText.done, kind: 'actual' }
  }
  if (status === 'RUNNING') {
    return { children: trainingWeekText.running, kind: 'planned' }
  }
  return isPast
    ? { children: trainingWeekText.notDone, kind: 'skipped' }
    : { children: trainingWeekText.planned, kind: 'planned' }
}
