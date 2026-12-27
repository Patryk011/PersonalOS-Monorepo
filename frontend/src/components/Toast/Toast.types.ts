import type { ReactNode } from 'react'

import type { TIconName } from '@ui/Icon/Icon.types'

export interface IToastProps {
  actionLabel: string
  children: ReactNode
  icon: TIconName
  onAction: () => void
}
