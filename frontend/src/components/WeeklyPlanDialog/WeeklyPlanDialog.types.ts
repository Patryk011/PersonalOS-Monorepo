import type { TTrainingDay } from '@hooks/useWorkoutLog/useWorkoutLog.types'

export interface IWeeklyPlanDialogMessages {
  messages?: {
    cancel?: string
    gym?: string
    name?: string
    nameError?: string
    other?: string
    save?: string
    time?: string
    title?: string
    type?: string
  }
}

export interface IWeeklyPlanDialogProps extends IWeeklyPlanDialogMessages {
  isOpen: boolean
  onClose: () => void
  onSave: (days: Array<TTrainingDay>) => Promise<void>
  plan: ReadonlyArray<TTrainingDay>
  weekStartsOn: 'MONDAY' | 'SUNDAY'
}

export type TWeeklyPlanFormProps = Omit<IWeeklyPlanDialogProps, 'isOpen'>
