import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'

import type { IExerciseDraft, TWeeklyPlanText } from '../WeeklyPlanDialog.types'

export interface IPlannedExercisesProps {
  errors: TFormErrors
  exercises: ReadonlyArray<IExerciseDraft>
  id: string
  isOpen: boolean
  onChange: (exercises: ReadonlyArray<IExerciseDraft>) => void
  onToggle: () => void
  text: TWeeklyPlanText
}
