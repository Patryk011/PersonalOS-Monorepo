import { useQuery } from '@tanstack/react-query'

import { getExerciseProgress } from '@api/exercises/exercises.api'

import { shownPoints } from './useExerciseProgress.consts'

export const useExerciseProgress = (exerciseId: string) => {
  const {
    data: progress,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({
    queryFn: () => getExerciseProgress({ id: exerciseId, limit: shownPoints }),
    queryKey: ['exercise-progress', exerciseId],
  })

  return { hasFailed, progress, retry }
}
