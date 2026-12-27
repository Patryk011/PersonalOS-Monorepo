import type { TWorkout } from '@hooks/useWorkouts/useWorkouts.types'
import { toPace } from '@hooks/useWorkouts/useWorkouts.utils'

export const toWorkoutNote = (workout: TWorkout) => {
  const { kind, note, sets } = workout
  if (kind === 'OTHER') {
    return note ?? toPace(workout)
  }
  const exerciseCount = new Set(sets.filter(({ completed }) => completed).map(({ exerciseName }) => exerciseName)).size
  return `${exerciseCount} ${exerciseCount === 1 ? 'exercise' : 'exercises'}`
}
