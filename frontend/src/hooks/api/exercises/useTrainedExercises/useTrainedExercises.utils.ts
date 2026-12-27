import { getExercises } from '@api/exercises/exercises.api'
import { getFitnessSummary } from '@api/fitness/fitness.api'

import type { TWorkout, TWorkoutSet } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

export const findLatestExerciseId = (
  workouts: ReadonlyArray<
    { sets: ReadonlyArray<Pick<TWorkoutSet, 'completed' | 'exerciseId'>> } & Pick<TWorkout, 'id'>
  >,
) =>
  workouts.flatMap(({ sets }) => sets).find(({ completed, exerciseId }) => completed && exerciseId)?.exerciseId ??
  undefined

export const loadTrainedExercises = async (today: string) => {
  const [exercises, { recentWorkouts }] = await Promise.all([getExercises(), getFitnessSummary({ date: today })])
  return { exercises, latestId: findLatestExerciseId(recentWorkouts) ?? exercises.at(0)?.id }
}
