import type { TWorkoutSet } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

import type { IExerciseSetsProps } from '../ExerciseSets/ExerciseSets.types'

export interface ISetCardProps {
  onRemove: () => void
  onSave: IExerciseSetsProps['onSaveSet']
  set: TWorkoutSet
}
