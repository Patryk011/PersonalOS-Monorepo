import type { ReactNode } from 'react'

import type { TIconName, TModuleTone } from '@atoms/Icon/Icon.types'

export interface ISettingRowProps {
  children: ReactNode
  controlId?: string
  description?: string
  icon?: TIconName
  label: string
  tone?: TModuleTone
}
