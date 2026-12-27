import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import type { TWorkoutChange } from './useWorkouts.types'

export const useWorkouts = (from: string, to: string) => {
  const loadWorkouts = () => apiRequest('get', '/api/v1/fitness/workouts', { from, to })

  const { data, hasFailed, retry, update } = useLoad(loadWorkouts)

  const refresh = () => loadWorkouts().then((workouts) => update(() => workouts), retry)

  const changeWorkout = async (workoutId: string, change: TWorkoutChange) => {
    await apiRequest('patch', '/api/v1/fitness/workouts/{id}', change, workoutId)
    await refresh()
  }

  const deleteWorkout = async (workoutId: string) => {
    await apiRequest('delete', '/api/v1/fitness/workouts/{id}', undefined, workoutId)
    await refresh()
  }

  return { changeWorkout, deleteWorkout, hasFailed, retry, workouts: data }
}
