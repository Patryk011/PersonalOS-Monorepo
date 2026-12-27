import type { TWorkout, TWorkoutSet } from '../useWorkouts/useWorkouts.types'

export const findLatestExerciseId = (
  workouts: ReadonlyArray<
    { sets: ReadonlyArray<Pick<TWorkoutSet, 'completed' | 'exerciseId'>> } & Pick<TWorkout, 'id'>
  >,
) =>
  workouts.flatMap(({ sets }) => sets).find(({ completed, exerciseId }) => completed && exerciseId)?.exerciseId ??
  undefined
