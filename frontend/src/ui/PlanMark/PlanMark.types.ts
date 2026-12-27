import type { ReactNode } from 'react'

import type { TModuleTone } from '@ui/Icon/Icon.types'

export interface IPlanMarkProps {
  children?: ReactNode
  kind: 'actual' | 'planned' | 'skipped'
  size?: 'lg'
  tone?: TModuleTone
}
