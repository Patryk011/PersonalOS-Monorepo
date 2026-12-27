import { Toast } from '@components/Toast/Toast'

import { unsavedToastMessages } from './UnsavedToast.messages'
import type { IUnsavedToastProps } from './UnsavedToast.types'

export const UnsavedToast = ({ messages, onRetry }: IUnsavedToastProps) => {
  const { retry, unsaved } = { ...unsavedToastMessages, ...messages }

  return (
    <Toast actionLabel={retry} icon="circle-alert" onAction={onRetry}>
      {unsaved}
    </Toast>
  )
}
