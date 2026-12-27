import { useMutation, useQuery } from '@tanstack/react-query'

import { deleteWorkout as removeWorkout, getWorkouts, updateWorkout } from '@api/workouts/workouts.api'

export const useWorkouts = (from: string, to: string) => {
  const {
    data: workouts,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => getWorkouts({ from, to }), queryKey: ['workouts', from, to] })
  const { mutateAsync: changeWorkout } = useMutation({ mutationFn: updateWorkout })
  const { mutateAsync: deleteWorkout } = useMutation({ mutationFn: removeWorkout })

  return { changeWorkout, deleteWorkout, hasFailed, retry, workouts }
}
