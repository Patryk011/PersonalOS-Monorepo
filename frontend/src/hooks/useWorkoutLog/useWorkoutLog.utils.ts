import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { apiRequest } from '@services/api/apiRequest'

import type { TWorkoutSet } from '../useWorkouts/useWorkouts.types'
import { historyDays } from './useWorkoutLog.consts'
import type { IPlannedWorkout, IWorkoutLog, TPlanItem, TSetInput } from './useWorkoutLog.types'

export const isSameName = (first: string, second: string) => first.trim().toLowerCase() === second.trim().toLowerCase()

export const loadWorkoutLog = async (day: Date): Promise<IWorkoutLog> => {
  const today = toIsoDay(day)
  const [workouts, plan, calendar, exercises, week, nextWeek] = await Promise.all([
    apiRequest('get', '/api/v1/fitness/workouts', { from: toIsoDay(addDays(day, 1 - historyDays)), to: today }),
    apiRequest('get', '/api/v1/fitness/weekly-plan'),
    apiRequest('get', '/api/v1/calendar', { from: today, to: today }),
    apiRequest('get', '/api/v1/fitness/exercises'),
    apiRequest('get', '/api/v1/fitness/summary', { date: today }),
    apiRequest('get', '/api/v1/fitness/summary', { date: toIsoDay(addDays(day, 7)) }),
  ])
  const { activeWorkoutId } = week
  return {
    active: activeWorkoutId
      ? await apiRequest('get', '/api/v1/fitness/workouts/{id}', undefined, activeWorkoutId)
      : undefined,
    exercises,
    plan,
    planItems: calendar.days.flatMap(({ items }) => items),
    schedule: [...week.weekSchedule, ...nextWeek.weekSchedule],
    week,
    workouts: workouts.filter(({ status }) => status === 'COMPLETED'),
  }
}

export const findLastWorkout = (workouts: IWorkoutLog['workouts'], name: string) =>
  workouts.find(({ title }) => isSameName(title, name))

export const toPlannedWorkouts = (
  { plan, schedule, workouts }: Pick<IWorkoutLog, 'plan' | 'schedule' | 'workouts'>,
  today: Date,
): ReadonlyArray<IPlannedWorkout> =>
  Array.from({ length: 7 }, (_, daysAhead) => addDays(today, daysAhead)).flatMap((day, daysAhead) => {
    const planned = schedule.find(({ date }) => date === toIsoDay(day))?.summary
    if (!planned?.workoutTitle || planned.status !== 'PLANNED') {
      return []
    }
    const { plannedTime, workoutTitle } = planned
    const kind = plan.find((item) => isSameName(item.workoutTitle ?? '', workoutTitle))?.kind ?? 'STRENGTH'
    return [{ day, daysAhead, kind, last: findLastWorkout(workouts, workoutTitle), plannedTime, title: workoutTitle }]
  })

export const findPlanItemId = (planItems: ReadonlyArray<TPlanItem>, workoutTitle: string) =>
  planItems.find(
    ({ status, title, type }) => type === 'WORKOUT' && status === 'PLANNED' && isSameName(title, workoutTitle),
  )?.id

export const toSetInput = (
  { bodyweight, completed, exerciseId, exerciseName, reps, setNumber, weightKg }: TWorkoutSet,
  change: Partial<TSetInput>,
): TSetInput => ({ bodyweight, completed, exerciseId, exerciseName, reps, setNumber, weightKg, ...change })
