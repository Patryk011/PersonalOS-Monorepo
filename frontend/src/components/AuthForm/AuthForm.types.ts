import type { ReactNode } from 'react'

import type { TFormErrors, TSubmitForm } from '@hooks/useFormSubmit/useFormSubmit.types'

import type { TButtonVariant } from '@ui/Button/Button.types'

export interface IAuthFormProps {
  children: (errors: TFormErrors) => ReactNode
  footer?: ReactNode
  intro?: string
  onSubmit: TSubmitForm
  submitLabel: string
  submitVariant?: TButtonVariant
  title: string
}
