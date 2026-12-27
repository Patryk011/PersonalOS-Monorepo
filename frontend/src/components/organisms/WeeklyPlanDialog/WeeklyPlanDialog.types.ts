import type { TExercise, TTrainingDay } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.types'

export interface IWeeklyPlanDialogMessages {
  messages?: {
    cancel?: string
    exercise?: string
    exerciseAdd?: string
    exerciseError?: string
    exerciseMany?: string
    exerciseOne?: string
    exerciseRemove?: string
    exercisesEmpty?: string
    exerciseUsedError?: string
    gym?: string
    name?: string
    nameError?: string
    other?: string
    reps?: string
    repsError?: string
    save?: string
    sets?: string
    setsError?: string
    time?: string
    title?: string
    type?: string
    weight?: string
    weightError?: string
    weightHint?: string
  }
}

export type TWeeklyPlanText = Required<NonNullable<IWeeklyPlanDialogMessages['messages']>>

export interface IExerciseDraft {
  id: string
  name: string
  reps: string
  sets: string
  weight: string
}

export interface IDayDraft extends Omit<TTrainingDay, 'exercises'> {
  exercises: ReadonlyArray<IExerciseDraft>
}

export interface IWeeklyPlanDialogProps extends IWeeklyPlanDialogMessages {
  exercises: ReadonlyArray<TExercise>
  isOpen: boolean
  onClose: () => void
  onSave: (days: Array<TTrainingDay>) => Promise<unknown>
  plan: ReadonlyArray<TTrainingDay>
  weekStartsOn: 'MONDAY' | 'SUNDAY'
}

export type TWeeklyPlanFormProps = Omit<IWeeklyPlanDialogProps, 'isOpen'>
