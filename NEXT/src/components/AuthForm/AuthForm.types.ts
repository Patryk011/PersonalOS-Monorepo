import type { ReactNode } from 'react'

import type { TFormErrors } from '@services/api/toFormErrors'

export interface IAuthFormProps {
  children: (errors: TFormErrors) => ReactNode
  footer?: ReactNode
  intro?: string
  onSubmit: (data: FormData) => Promise<TFormErrors | void>
  submitLabel: string
  title: string
}
