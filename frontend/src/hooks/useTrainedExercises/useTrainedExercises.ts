import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import { findLatestExerciseId } from './useTrainedExercises.utils'

export const useTrainedExercises = (today: string) => {
  const { data, hasFailed, retry } = useLoad(async () => {
    const [exercises, { recentWorkouts }] = await Promise.all([
      apiRequest('get', '/api/v1/fitness/exercises'),
      apiRequest('get', '/api/v1/fitness/summary', { date: today }),
    ])
    return { exercises, latestId: findLatestExerciseId(recentWorkouts) ?? exercises.at(0)?.id }
  })

  return { hasFailed, retry, trained: data }
}
