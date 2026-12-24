import type { ReactNode } from 'react'

import type { TFormErrors, TSubmitForm } from '@hooks/useFormSubmit/useFormSubmit.types'

import type { TButtonVariant } from '@ui/Button/Button.types'

export type TFormActionsLayout = 'dialog' | 'start' | 'stretch'

export interface IFormProps {
  actionsLayout?: TFormActionsLayout
  children: (errors: TFormErrors) => ReactNode
  isSubmitDisabled?: boolean
  onSubmit: TSubmitForm
  savedText?: string
  secondaryAction?: ReactNode
  submitLabel: string
  submitVariant?: TButtonVariant
}
