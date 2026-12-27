import type { ReactNode } from 'react'

import type { TFormErrors, TSubmitForm } from '@hooks/useFormSubmit/useFormSubmit.types'

import type { TButtonVariant } from '@ui/Button/Button.types'
import type { TIconName } from '@ui/Icon/Icon.types'

export type TFormActionsLayout = 'dialog' | 'start' | 'steps' | 'stretch'

export interface IFormProps {
  actionsLayout?: TFormActionsLayout
  children: (errors: TFormErrors) => ReactNode
  isSubmitDisabled?: boolean
  onSubmit: TSubmitForm
  savedText?: string
  secondaryAction?: ReactNode
  submitIcon?: TIconName
  submitLabel: string
  submitVariant?: TButtonVariant
}
