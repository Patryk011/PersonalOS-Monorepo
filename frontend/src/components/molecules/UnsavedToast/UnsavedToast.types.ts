export interface IUnsavedToastMessages {
  messages?: {
    retry?: string
    unsaved?: string
  }
}

export interface IUnsavedToastProps extends IUnsavedToastMessages {
  onRetry: () => void
}
