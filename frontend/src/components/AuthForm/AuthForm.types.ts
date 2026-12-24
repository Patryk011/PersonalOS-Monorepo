import type { ReactNode } from 'react'

import type { IFormProps } from '@components/Form/Form.types'

export interface IAuthFormProps extends Pick<IFormProps, 'children' | 'onSubmit' | 'submitLabel' | 'submitVariant'> {
  footer?: ReactNode
  intro?: string
  title: string
}
