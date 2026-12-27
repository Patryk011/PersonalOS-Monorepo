import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { apiRequest } from '@services/api/apiRequest'

import type { TWorkoutSet } from '../useWorkouts/useWorkouts.types'
import { historyDays } from './useWorkoutLog.consts'
import type { IWorkoutLog, TPlanItem, TSetInput } from './useWorkoutLog.types'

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
    loadPercent: week.weekLoadPercent,
    plan,
    planItems: calendar.days.flatMap(({ items }) => items),
    workouts: workouts.filter(({ status }) => status === 'COMPLETED'),
  }
}

export const findPlanItemId = (planItems: ReadonlyArray<TPlanItem>, workoutTitle: string) =>
  planItems.find(
    ({ status, title, type }) => type === 'WORKOUT' && status === 'PLANNED' && isSameName(title, workoutTitle),
  )?.id

export const toSetInput = (
  { bodyweight, completed, exerciseId, exerciseName, reps, setNumber, weightKg }: TWorkoutSet,
  change: Partial<TSetInput>,
): TSetInput => ({ bodyweight, completed, exerciseId, exerciseName, reps, setNumber, weightKg, ...change })
