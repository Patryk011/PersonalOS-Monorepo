import type { ReactNode } from 'react'

import type { TFormErrors } from '@services/api/toFormErrors.types'

import type { TButtonVariant } from '@ui/Button/Button.types'

export interface IAuthFormProps {
  children: (errors: TFormErrors) => ReactNode
  footer?: ReactNode
  intro?: string
  onSubmit: (data: FormData) => Promise<TFormErrors | void>
  submitLabel: string
  submitVariant?: TButtonVariant
  title: string
}
