import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { apiRequest } from '@services/api/apiRequest'

import type { TWorkoutSet } from '../useWorkouts/useWorkouts.types'
import { historyDays } from './useWorkoutLog.consts'
import type { IPlannedWorkout, IWorkoutLog, TPlanItem, TSetInput } from './useWorkoutLog.types'

export const isSameName = (first: string, second: string) => first.trim().toLowerCase() === second.trim().toLowerCase()

export const loadWorkoutLog = async (day: Date): Promise<IWorkoutLog> => {
  const today = toIsoDay(day)
  const [workouts, plan, calendar, exercises, week] = await Promise.all([
    apiRequest('get', '/api/v1/fitness/workouts', { from: toIsoDay(addDays(day, 1 - historyDays)), to: today }),
    apiRequest('get', '/api/v1/fitness/weekly-plan'),
    apiRequest('get', '/api/v1/calendar', { from: today, to: today }),
    apiRequest('get', '/api/v1/fitness/exercises'),
    apiRequest('get', '/api/v1/fitness/summary', { date: today }),
  ])
  const activeId = workouts.find(({ status }) => status === 'IN_PROGRESS')?.id
  return {
    active: activeId ? await apiRequest('get', '/api/v1/fitness/workouts/{id}', undefined, activeId) : undefined,
    exercises,
    plan,
    planItems: calendar.days.flatMap(({ items }) => items),
    week,
    workouts: workouts.filter(({ status }) => status === 'COMPLETED'),
  }
}

export const findLastWorkout = (workouts: IWorkoutLog['workouts'], name: string) =>
  workouts.find(({ title }) => isSameName(title, name))

export const toPlannedWorkouts = (
  { plan, workouts }: Pick<IWorkoutLog, 'plan' | 'workouts'>,
  today: Date,
): ReadonlyArray<IPlannedWorkout> =>
  Array.from({ length: 7 }, (_, daysAhead) => addDays(today, daysAhead)).flatMap((day, daysAhead) =>
    plan.flatMap(({ dayOfWeek, kind, plannedTime, workoutTitle }) => {
      const last = findLastWorkout(workouts, workoutTitle ?? '')
      const isDone = last?.date === toIsoDay(day)
      return workoutTitle && !isDone && dayOfWeek === (day.getDay() || 7)
        ? [{ day, daysAhead, kind, last, plannedTime, title: workoutTitle }]
        : []
    }),
  )

export const findPlanItemId = (planItems: ReadonlyArray<TPlanItem>, workoutTitle: string) =>
  planItems.find(
    ({ status, title, type }) => type === 'WORKOUT' && status === 'PLANNED' && isSameName(title, workoutTitle),
  )?.id

export const toSetInput = (
  { bodyweight, completed, exerciseId, exerciseName, reps, setNumber, weightKg }: TWorkoutSet,
  change: Partial<TSetInput>,
): TSetInput => ({ bodyweight, completed, exerciseId, exerciseName, reps, setNumber, weightKg, ...change })
