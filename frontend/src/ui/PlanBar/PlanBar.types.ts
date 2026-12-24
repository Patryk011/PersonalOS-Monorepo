import type { TModuleTone } from '@ui/Icon/Icon.types'

export interface IPlanBarProps {
  actualPercent: number
  direction?: 'horizontal' | 'vertical'
  isSkipped?: boolean
  tone?: TModuleTone
}
