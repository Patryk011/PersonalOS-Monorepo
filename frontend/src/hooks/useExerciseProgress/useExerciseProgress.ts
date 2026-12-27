import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import { shownPoints } from './useExerciseProgress.consts'

export const useExerciseProgress = (exerciseId: string) => {
  const { data, hasFailed, retry } = useLoad(() =>
    apiRequest('get', '/api/v1/fitness/exercises/{id}/progress', { limit: shownPoints }, exerciseId),
  )

  return { hasFailed, points: data?.points, retry }
}
