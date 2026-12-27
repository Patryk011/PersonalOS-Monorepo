import type { ReactNode } from 'react'

import type { TIconName, TModuleTone } from '@atoms/Icon/Icon.types'

export interface ISummaryRowProps {
  aside?: ReactNode
  children?: ReactNode
  emptyText?: string
  icon: TIconName
  label: string
  tone: TModuleTone
}
