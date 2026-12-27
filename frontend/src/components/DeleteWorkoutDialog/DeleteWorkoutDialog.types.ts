export interface IDeleteWorkoutDialogMessages {
  messages?: {
    cancel?: string
    description?: string
    submit?: string
    title?: string
  }
}

export interface IDeleteWorkoutDialogProps extends IDeleteWorkoutDialogMessages {
  isOpen: boolean
  onClose: () => void
  onDelete: () => Promise<void>
}
