import type { TWorkout } from '@hooks/useWorkouts/useWorkouts.types'
import { toPace } from '@hooks/useWorkouts/useWorkouts.utils'

export const toWorkoutNote = (workout: TWorkout) => {
  const { exerciseCount, kind, note } = workout
  if (kind === 'OTHER') {
    return note ?? toPace(workout)
  }
  return `${exerciseCount} ${exerciseCount === 1 ? 'exercise' : 'exercises'}`
}
