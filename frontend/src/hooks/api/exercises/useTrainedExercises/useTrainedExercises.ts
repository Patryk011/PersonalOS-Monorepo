import { useQuery } from '@tanstack/react-query'

import { loadTrainedExercises } from './useTrainedExercises.utils'

export const useTrainedExercises = (today: string) => {
  const {
    data: trained,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => loadTrainedExercises(today), queryKey: ['trained-exercises', today] })

  return { hasFailed, retry, trained }
}
