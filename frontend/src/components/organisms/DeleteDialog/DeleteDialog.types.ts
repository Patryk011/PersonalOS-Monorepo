export interface IDeleteDialogMessages {
  messages?: {
    cancel?: string
    submit?: string
  }
}

export interface IDeleteDialogProps extends IDeleteDialogMessages {
  description: string
  id: string
  isOpen: boolean
  onClose: () => void
  onDelete: () => Promise<unknown>
  title: string
}
