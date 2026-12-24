export interface ILoadFailureMessages {
  messages?: {
    description?: string
    retry?: string
    title?: string
  }
}

export interface ILoadFailureProps extends ILoadFailureMessages {
  onRetry: () => void
}
